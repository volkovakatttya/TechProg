// disciplineSliceModels.ts
export type PollType = 'single' | 'multiple' | 'quiz';

export interface FileItem {
  id: string;
  name: string;
  type: string;
  size: string;
  url: string;
}

export interface PollData {
  question: string;
  options: string[];
  type: PollType;
  correctAnswer?: number;
  additionalInfo?: string;
}

export interface Message {
  id: number;
  text: string;
  timestamp: string;
  files?: FileItem[];
  attachedFiles?: string[];
  pollData?: PollData;
  senderId: number;
  chatId: number;
  pinnedAt?: string;
  replyToId?: number;
  editedAt?: string;
}

export interface PollVote {
  selectedOptions: number[];
  hasVoted: boolean;
}

export interface PollForm {
  question: string;
  options: string[];
  type: PollType;
  correctAnswer: number | null;
  additionalInfo: string;
}

export interface DisciplineState {
  messages: Message[];
  pollVotes: Record<string, PollVote>;
  pollForm: PollForm;
  showPollInfo?: string;
  selectedMessageIds: number[];
  replyingToMessageId?: number;
  editingMessageId?: number;
}

export const initialState: DisciplineState = {
  messages: [],
  pollVotes: {},
  pollForm: {
    question: '',
    options: ['', ''],
    type: 'single',
    correctAnswer: null,
    additionalInfo: ''
  },
  selectedMessageIds: []
};