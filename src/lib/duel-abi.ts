export const DUEL_ABI = [
  "function nextMatchId() view returns (uint256)",
  "function getPublicMatch(uint256 matchId) view returns (address playerOne,address playerTwo,uint8 status,uint64 createdAt,uint64 submissionDeadline,bytes32 courseId,uint32 courseVersion,uint64 courseSeed,bool playerOneSubmitted,bool playerTwoSubmitted,bool resultFinalized,uint8 outcome,address winner)",
  "function expireMatch(uint256 matchId)",
  "function createMatch(address opponent, bytes32 courseId, uint32 courseVersion, uint64 courseSeed, uint64 submissionDeadline) returns (uint256)",
  "function getPublicMatch(uint256 matchId) view returns (address playerOne,address playerTwo,uint8 status,uint64 createdAt,uint64 submissionDeadline,bytes32 courseId,uint32 courseVersion,uint64 courseSeed,bool playerOneSubmitted,bool playerTwoSubmitted,bool resultFinalized,uint8 outcome,address winner)",
  "event MatchCreated(uint256 indexed matchId,address indexed playerOne,address indexed playerTwo,bytes32 courseId,uint32 courseVersion,uint64 courseSeed,uint64 submissionDeadline)"
] as const;
