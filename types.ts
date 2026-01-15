export interface AttachmentStats {
  Photo: number;
  Audio: number;
  Reel: number;
  Gif: number;
  Video: number;
}

export interface StatsBase {
  totalMessages: number;
  messagesWithText: number;
  totalWords: number;
  topWord: string;
  topEmoji: string;
  avgWordsPerMsg: number;
  reactions: number;
  topReaction: string;
  postsSent: number;
  reelsSent: number;
  audioDuration: number;
  attachments: AttachmentStats;
}

export interface ParticipantStats extends StatsBase {
  name: string;
}

export interface ConversationStats extends StatsBase {
  id: string; // The conversation ID or name
  participants: ParticipantStats[];
}

export interface GlobalStats extends StatsBase {
  totalConversations: number;
}

export interface ParsedReport {
  global: GlobalStats;
  mainUser: ParticipantStats;
  conversations: ConversationStats[];
  aggregatedParticipants: ParticipantStats[]; // Calculated after parsing
}