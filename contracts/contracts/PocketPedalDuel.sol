// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, ebool, euint8, euint32, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/// @title POCKET PEDAL Shadow Duel
/// @notice A two-player BMX duel that keeps each player's boost window and
///         computed score encrypted, revealing only the match outcome.
/// @dev Race evidence is validated by a configured trusted verifier. FHE does
///      not prove that the client played honestly; see docs/THREAT_MODEL.md.
contract PocketPedalDuel is ZamaEthereumConfig, EIP712 {
    using ECDSA for bytes32;

    enum MatchStatus {
        None,
        Open,
        AwaitingReveal,
        Resolved
    }

    uint8 public constant PLAYER_ONE_WINS = 0;
    uint8 public constant PLAYER_TWO_WINS = 1;
    uint8 public constant DRAW = 2;
    uint8 public constant INVALID_STRATEGY = 3;
    uint8 public constant PLAYER_ONE_FORFEIT = 4;
    uint8 public constant PLAYER_TWO_FORFEIT = 5;
    uint8 public constant CANCELLED = 6;

    uint32 public constant MAX_BASE_SCORE = 1_000_000;
    uint16 public constant MAX_SECTOR_SCORE = 10_000;
    uint32 public constant BOOST_NUMERATOR = 15;
    uint32 public constant BOOST_DENOMINATOR = 100;

    bytes32 private constant RUN_ATTESTATION_TYPEHASH = keccak256(
        "RunAttestation(uint256 matchId,address player,bytes32 courseId,uint32 courseVersion,uint64 courseSeed,uint32 baseScore,uint16 launchScore,uint16 flowScore,uint16 finishScore,uint64 runNonce,uint64 validUntil)"
    );

    struct Match {
        address playerOne;
        address playerTwo;
        MatchStatus status;
        uint64 createdAt;
        uint64 submissionDeadline;
        bytes32 courseId;
        uint32 courseVersion;
        uint64 courseSeed;
        bool playerOneSubmitted;
        bool playerTwoSubmitted;
        euint32 encryptedScoreOne;
        euint32 encryptedScoreTwo;
        ebool encryptedValidOne;
        ebool encryptedValidTwo;
        euint8 encryptedOutcome;
        bool hasEncryptedOutcome;
        bool resultFinalized;
        address winner;
        uint8 outcome;
    }

    address public immutable verifier;
    uint256 public nextMatchId = 1;
    mapping(uint256 => Match) private matches;
    mapping(uint256 => mapping(address => mapping(uint64 => bool))) public usedRunNonces;

    event MatchCreated(
        uint256 indexed matchId,
        address indexed playerOne,
        address indexed playerTwo,
        bytes32 courseId,
        uint32 courseVersion,
        uint64 courseSeed,
        uint64 submissionDeadline
    );
    event StrategySubmitted(uint256 indexed matchId, address indexed player);
    event EncryptedOutcomeReady(uint256 indexed matchId, bytes32 encryptedOutcomeHandle);
    event MatchResolved(uint256 indexed matchId, uint8 outcome, address indexed winner);

    error InvalidPlayer();
    error InvalidMatch();
    error WrongStatus();
    error NotAuthorised();
    error AlreadySubmitted();
    error InvalidAttestation();
    error ExpiredAttestation();
    error ScoreOutOfRange();
    error ResultNotReady();
    error ResultAlreadyFinalized();
    error InvalidOutcome();
    error InvalidCourse();
    error DeadlineNotPassed();

    constructor(address verifierAddress) EIP712("PocketPedalDuel", "1") {
        if (verifierAddress == address(0)) revert InvalidPlayer();
        verifier = verifierAddress;
    }

    /// @notice Opens a duel with immutable course parameters and a submission deadline.
    function createMatch(
        address opponent,
        bytes32 courseId,
        uint32 courseVersion,
        uint64 courseSeed,
        uint64 submissionDeadline
    ) external returns (uint256 matchId) {
        if (opponent == address(0) || opponent == msg.sender) revert InvalidPlayer();
        if (courseId == bytes32(0) || courseVersion == 0) revert InvalidCourse();
        if (submissionDeadline <= block.timestamp) revert ExpiredAttestation();

        matchId = nextMatchId++;
        Match storage game = matches[matchId];
        game.playerOne = msg.sender;
        game.playerTwo = opponent;
        game.status = MatchStatus.Open;
        game.createdAt = uint64(block.timestamp);
        game.submissionDeadline = submissionDeadline;
        game.courseId = courseId;
        game.courseVersion = courseVersion;
        game.courseSeed = courseSeed;

        emit MatchCreated(
            matchId,
            msg.sender,
            opponent,
            courseId,
            courseVersion,
            courseSeed,
            submissionDeadline
        );
    }

    /// @notice Submits an encrypted boost window and a verifier-signed race attestation.
    /// @dev Strategy: 0 = Launch, 1 = Flow, 2 = Finish. The strategy and resulting
    ///      score are never emitted or stored as plaintext.
    function submitStrategy(
        uint256 matchId,
        externalEuint8 encryptedStrategy,
        bytes calldata inputProof,
        uint32 baseScore,
        uint16 launchScore,
        uint16 flowScore,
        uint16 finishScore,
        uint64 runNonce,
        uint64 validUntil,
        bytes calldata verifierSignature
    ) external {
        Match storage game = matches[matchId];
        if (game.status == MatchStatus.None) revert InvalidMatch();
        if (game.status != MatchStatus.Open) revert WrongStatus();
        if (msg.sender != game.playerOne && msg.sender != game.playerTwo) revert NotAuthorised();
        if ((msg.sender == game.playerOne && game.playerOneSubmitted) ||
            (msg.sender == game.playerTwo && game.playerTwoSubmitted)) revert AlreadySubmitted();
        if (block.timestamp > game.submissionDeadline || block.timestamp > validUntil) revert ExpiredAttestation();
        if (baseScore > MAX_BASE_SCORE || launchScore > MAX_SECTOR_SCORE ||
            flowScore > MAX_SECTOR_SCORE || finishScore > MAX_SECTOR_SCORE) revert ScoreOutOfRange();
        if (usedRunNonces[matchId][msg.sender][runNonce]) revert InvalidAttestation();

        bytes32 structHash = keccak256(
            abi.encode(
                RUN_ATTESTATION_TYPEHASH,
                matchId,
                msg.sender,
                game.courseId,
                game.courseVersion,
                game.courseSeed,
                baseScore,
                launchScore,
                flowScore,
                finishScore,
                runNonce,
                validUntil
            )
        );
        address recovered = ECDSA.recover(_hashTypedDataV4(structHash), verifierSignature);
        if (recovered != verifier) revert InvalidAttestation();
        usedRunNonces[matchId][msg.sender][runNonce] = true;

        euint8 strategy = FHE.fromExternal(encryptedStrategy, inputProof);
        FHE.allowThis(strategy);

        (euint32 encryptedScore, ebool validStrategy) = _calculateEncryptedScore(
            strategy,
            baseScore,
            launchScore,
            flowScore,
            finishScore
        );

        encryptedScore = FHE.select(validStrategy, encryptedScore, FHE.asEuint32(0));
        FHE.allowThis(encryptedScore);
        FHE.allowThis(validStrategy);

        if (msg.sender == game.playerOne) {
            game.playerOneSubmitted = true;
            game.encryptedScoreOne = encryptedScore;
            game.encryptedValidOne = validStrategy;
        } else {
            game.playerTwoSubmitted = true;
            game.encryptedScoreTwo = encryptedScore;
            game.encryptedValidTwo = validStrategy;
        }

        emit StrategySubmitted(matchId, msg.sender);

        if (game.playerOneSubmitted && game.playerTwoSubmitted) {
            _computeOutcome(game);
            game.status = MatchStatus.AwaitingReveal;
            emit EncryptedOutcomeReady(matchId, FHE.toBytes32(game.encryptedOutcome));
        }
    }

    function _calculateEncryptedScore(
        euint8 strategy,
        uint32 baseScore,
        uint16 launchScore,
        uint16 flowScore,
        uint16 finishScore
    ) private returns (euint32 score, ebool validStrategy) {
        ebool isLaunch = FHE.eq(strategy, FHE.asEuint8(0));
        ebool isFlow = FHE.eq(strategy, FHE.asEuint8(1));
        ebool isFinish = FHE.eq(strategy, FHE.asEuint8(2));
        validStrategy = FHE.lt(strategy, FHE.asEuint8(3));
        FHE.allowThis(isLaunch);
        FHE.allowThis(isFlow);
        FHE.allowThis(isFinish);
        FHE.allowThis(validStrategy);

        euint32 selectedSector = FHE.select(isLaunch, FHE.asEuint32(launchScore), FHE.asEuint32(0));
        FHE.allowThis(selectedSector);
        selectedSector = FHE.select(isFlow, FHE.asEuint32(flowScore), selectedSector);
        FHE.allowThis(selectedSector);
        selectedSector = FHE.select(isFinish, FHE.asEuint32(finishScore), selectedSector);
        FHE.allowThis(selectedSector);

        // floor(selectedSector * 15 / 100), with the division performed by
        // a public constant as supported by the FHEVM arithmetic API.
        euint32 percentage = FHE.mul(selectedSector, FHE.asEuint32(BOOST_NUMERATOR));
        FHE.allowThis(percentage);
        euint32 boostBonus = FHE.div(percentage, BOOST_DENOMINATOR);
        FHE.allowThis(boostBonus);
        score = FHE.add(FHE.asEuint32(baseScore), boostBonus);
        FHE.allowThis(score);
    }

    function _computeOutcome(Match storage game) private {
        ebool playerOneWins = FHE.gt(game.encryptedScoreOne, game.encryptedScoreTwo);
        ebool playerTwoWins = FHE.gt(game.encryptedScoreTwo, game.encryptedScoreOne);
        ebool bothStrategiesValid = FHE.and(game.encryptedValidOne, game.encryptedValidTwo);
        FHE.allowThis(playerOneWins);
        FHE.allowThis(playerTwoWins);
        FHE.allowThis(bothStrategiesValid);

        euint8 fallbackOutcome = FHE.select(
            playerTwoWins,
            FHE.asEuint8(PLAYER_TWO_WINS),
            FHE.asEuint8(DRAW)
        );
        FHE.allowThis(fallbackOutcome);
        euint8 rankedOutcome = FHE.select(
            playerOneWins,
            FHE.asEuint8(PLAYER_ONE_WINS),
            fallbackOutcome
        );
        FHE.allowThis(rankedOutcome);
        euint8 outcome = FHE.select(
            bothStrategiesValid,
            rankedOutcome,
            FHE.asEuint8(INVALID_STRATEGY)
        );

        game.encryptedOutcome = outcome;
        game.hasEncryptedOutcome = true;
        FHE.allowThis(outcome);
        FHE.makePubliclyDecryptable(outcome);
    }

    /// @notice Resolves an uncompleted duel after its submission deadline.
    /// @dev If exactly one player submitted, that player wins by forfeit. If
    ///      neither submitted, the duel is cancelled. No private value is revealed.
    function expireMatch(uint256 matchId) external {
        Match storage game = matches[matchId];
        if (game.status == MatchStatus.None) revert InvalidMatch();
        if (game.status != MatchStatus.Open) revert WrongStatus();
        if (block.timestamp <= game.submissionDeadline) revert DeadlineNotPassed();

        if (!game.playerOneSubmitted && !game.playerTwoSubmitted) {
            game.outcome = CANCELLED;
        } else if (game.playerOneSubmitted && !game.playerTwoSubmitted) {
            game.outcome = PLAYER_TWO_FORFEIT;
            game.winner = game.playerOne;
        } else {
            game.outcome = PLAYER_ONE_FORFEIT;
            game.winner = game.playerTwo;
        }

        game.resultFinalized = true;
        game.status = MatchStatus.Resolved;
        emit MatchResolved(matchId, game.outcome, game.winner);
    }

    /// @notice Finalizes the public outcome using Zama's decryption proof.
    function finalizeResult(
        uint256 matchId,
        bytes calldata abiEncodedCleartext,
        bytes calldata decryptionProof
    ) external {
        Match storage game = matches[matchId];
        if (game.resultFinalized) revert ResultAlreadyFinalized();
        if (game.status != MatchStatus.AwaitingReveal || !game.hasEncryptedOutcome) revert ResultNotReady();

        bytes32[] memory handles = new bytes32[](1);
        handles[0] = FHE.toBytes32(game.encryptedOutcome);
        FHE.checkSignatures(handles, abiEncodedCleartext, decryptionProof);

        uint8 revealedOutcome = abi.decode(abiEncodedCleartext, (uint8));
        if (revealedOutcome > INVALID_STRATEGY) revert InvalidOutcome();

        game.outcome = revealedOutcome;
        game.resultFinalized = true;
        game.status = MatchStatus.Resolved;
        if (revealedOutcome == PLAYER_ONE_WINS) game.winner = game.playerOne;
        if (revealedOutcome == PLAYER_TWO_WINS) game.winner = game.playerTwo;

        emit MatchResolved(matchId, revealedOutcome, game.winner);
    }

    function getPublicMatch(uint256 matchId)
        external
        view
        returns (
            address playerOne,
            address playerTwo,
            MatchStatus status,
            uint64 createdAt,
            uint64 submissionDeadline,
            bytes32 courseId,
            uint32 courseVersion,
            uint64 courseSeed,
            bool playerOneSubmitted,
            bool playerTwoSubmitted,
            bool resultFinalized,
            uint8 outcome,
            address winner
        )
    {
        Match storage game = matches[matchId];
        if (game.status == MatchStatus.None) revert InvalidMatch();
        return (
            game.playerOne,
            game.playerTwo,
            game.status,
            game.createdAt,
            game.submissionDeadline,
            game.courseId,
            game.courseVersion,
            game.courseSeed,
            game.playerOneSubmitted,
            game.playerTwoSubmitted,
            game.resultFinalized,
            game.outcome,
            game.winner
        );
    }

    function getEncryptedOutcome(uint256 matchId) external view returns (euint8) {
        Match storage game = matches[matchId];
        if (!game.hasEncryptedOutcome) revert ResultNotReady();
        return game.encryptedOutcome;
    }
}
