// disciplineSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../../root/rootStore';
import {
  DisciplineState,
  initialState,
  Message,
  PollData,
} from './disciplineSliceModels';

const disciplineSlice = createSlice({
  name: 'discipline',
  initialState: initialState as DisciplineState,
  reducers: {
    addMessage(state, action: PayloadAction<Message>) {
      state.messages.push(action.payload);
    },
    createPoll(state, action: PayloadAction<{ poll: PollData; }>) {
      const { poll } = action.payload;
      const msg: Message = {
        id: 0,
        text: poll.question,
        timestamp: new Date().toISOString(),
        chatId: 1,
        senderId: 1,
      };
      state.messages.push(msg);
    },
    vote(state, action: PayloadAction<{ messageId: number; optionIndex: number }>) {
      const { messageId, optionIndex } = action.payload;
      const current = state.pollVotes[messageId] || { selectedOptions: [], hasVoted: false };

      if (current.hasVoted) {
        // если уже подтверждён (hasVoted), игнорируем клики для single/quiz;
        const poll = state.messages.find(m => m.id === messageId)?.pollData;
        if (!poll || poll.type !== 'multiple') return;
      }

      const poll = state.messages.find(m => m.id === messageId)?.pollData;
      if (!poll) return;

      let newSelected = [...current.selectedOptions];

      if (poll.type === 'single' || poll.type === 'quiz') {
        newSelected = [optionIndex];
      } else if (poll.type === 'multiple') {
        if (newSelected.includes(optionIndex)) {
          newSelected = newSelected.filter(i => i !== optionIndex);
        } else {
          newSelected.push(optionIndex);
        }
      }

      state.pollVotes[messageId] = {
        selectedOptions: newSelected,
        hasVoted: poll.type === 'multiple' ? false : newSelected.length > 0
      };
    },
    submitVote(state, action: PayloadAction<{ messageId: number }>) {
      const { messageId } = action.payload;
      const cur = state.pollVotes[messageId];
      if (!cur) return;
      state.pollVotes[messageId] = { ...cur, hasVoted: true };
    },
    setPollForm(state, action: PayloadAction<Partial<DisciplineState['pollForm']>>) {
      state.pollForm = { ...state.pollForm, ...action.payload };
    },
    resetPollForm(state) {
      state.pollForm = { question: '', options: ['', ''], type: 'single', correctAnswer: null, additionalInfo: '' };
    },
    togglePollInfo(state, action: PayloadAction<number>) {
      state.showPollInfo = action.payload.toString();
    },
    pinMessage(state, action: PayloadAction<number>) {
      const message = state.messages.find(m => m.id === action.payload);
      if (message) {
        message.pinnedAt = new Date().toISOString();
      }
    },
    unpinMessage(state, action: PayloadAction<number>) {
      const message = state.messages.find(m => m.id === action.payload);
      if (message) {
        message.pinnedAt = undefined;
      }
    },
    setReplyingTo(state, action: PayloadAction<number | undefined>) {
      state.replyingToMessageId = action.payload;
    },
    setEditingMessage(state, action: PayloadAction<number | undefined>) {
      state.editingMessageId = action.payload;
    },
    editMessage(state, action: PayloadAction<{ messageId: number; text: string }>) {
      const message = state.messages.find(m => m.id === action.payload.messageId);
      if (message) {
        message.text = action.payload.text;
        message.editedAt = new Date().toISOString();
      }
      state.editingMessageId = undefined;
    },
    toggleMessageSelection(state, action: PayloadAction<number>) {
      const index = state.selectedMessageIds.indexOf(action.payload);
      if (index === -1) {
        state.selectedMessageIds.push(action.payload);
      } else {
        state.selectedMessageIds.splice(index, 1);
      }
    },

    clearMessageSelection(state) {
      state.selectedMessageIds = [];
    },
  }
});

export const {
  addMessage,
  createPoll,
  vote,
  submitVote,
  setPollForm,
  resetPollForm,
  togglePollInfo,
  pinMessage,
  unpinMessage,
  setReplyingTo,
  setEditingMessage,
  editMessage,
  toggleMessageSelection,
  clearMessageSelection,
} = disciplineSlice.actions;

export const getMessages = (state: RootState) => state.discipline.messages;
export const getPollVotes = (state: RootState) => state.discipline.pollVotes;
export const getPollForm = (state: RootState) => state.discipline.pollForm;
export const getShowPollInfo = (state: RootState) => state.discipline.showPollInfo;
export const getSelectedMessageIds = (state: RootState) => state.discipline.selectedMessageIds;
export const getReplyingToMessageId = (state: RootState) => state.discipline.replyingToMessageId;
export const getEditingMessageId = (state: RootState) => state.discipline.editingMessageId;
export const isMessagePinned = (message: Message): boolean => {
  return !!message.pinnedAt;
};

export default disciplineSlice.reducer;
