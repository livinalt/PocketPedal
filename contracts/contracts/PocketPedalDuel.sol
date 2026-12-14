// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * POCKET PEDAL — confidential duel domain skeleton.
 *
 * WARNING:
 * This contract is NOT an FHE implementation and is NOT ready for deployment.
 * Implement using the current official Zama FHEVM library and proof workflow.
 * Do not store plaintext private strategy values in this contract.
 */
contract PocketPedalDuel {
    enum MatchStatus {
        None,
        Open,
        StrategiesSubmitted,
        Resolved,
        Cancelled
    }

    struct Match {
        address playerOne;
        address playerTwo;
        MatchStatus status;
        uint64 createdAt;
        // TODO(FHE): add encrypted strategy handles using the current supported
        // Zama encrypted type(s), not plaintext uints.
        // TODO: store only the minimum public metadata needed for match lifecycle.
    }

    uint256 public nextMatchId = 1;
    mapping(uint256 => Match) private matches;

    event MatchCreated(uint256 indexed matchId, address indexed playerOne, address indexed playerTwo);
    event PlayerJoined(uint256 indexed matchId, address indexed player);
    event StrategySubmitted(uint256 indexed matchId, address indexed player);
    event MatchResolved(uint256 indexed matchId, address indexed winner);
    event MatchCancelled(uint256 indexed matchId);

    error InvalidPlayer();
    error InvalidMatch();
    error WrongStatus();
    error NotAuthorised();

    function createMatch(address opponent) external returns (uint256 matchId) {
        if (opponent == address(0) || opponent == msg.sender) revert InvalidPlayer();
        matchId = nextMatchId++;
        matches[matchId] = Match({
            playerOne: msg.sender,
            playerTwo: opponent,
            status: MatchStatus.Open,
            createdAt: uint64(block.timestamp)
        });
        emit MatchCreated(matchId, msg.sender, opponent);
    }

    function getPublicMatch(uint256 matchId)
        external
        view
        returns (address playerOne, address playerTwo, MatchStatus status, uint64 createdAt)
    {
        Match storage game = matches[matchId];
        if (game.status == MatchStatus.None) revert InvalidMatch();
        return (game.playerOne, game.playerTwo, game.status, game.createdAt);
    }

    /**
     * TODO(FHE): implement join / encrypted strategy submission.
     * The exact input signature depends on the selected official FHEVM version.
     * Validate caller, match phase, encrypted input proof and per-player permissions.
     */
    function submitEncryptedStrategy(
        uint256 /* matchId */,
        bytes calldata /* encryptedInput */,
        bytes calldata /* inputProof */
    ) external pure {
        revert("FHE integration not implemented");
    }

    /**
     * TODO(FHE): evaluate encrypted strategies and verify the supported
     * decryption proof before finalising. Never accept a caller-supplied winner
     * without cryptographic validation.
     */
    function finaliseConfidentialResult(
        uint256 /* matchId */,
        bytes calldata /* encryptedResult */,
        bytes calldata /* decryptionProof */
    ) external pure {
        revert("FHE integration not implemented");
    }
}
