// disciplineSliceHelpers.ts
import { PollVote } from './disciplineSliceModels';

export const calculatePercentage = (
  pollVotes: Record<string, PollVote>,
  messageId: number,
  optionIndex: number
): number => {
  const vote = pollVotes[messageId];
  if (!vote) return 0;
  const votersForMessage = Object.entries(pollVotes)
    .filter(([id, v]) => id === messageId.toString() && v.hasVoted)
    .map(([, v]) => v)


  if (votersForMessage.length === 0) return 0;

  const count = votersForMessage.filter(v => v.selectedOptions.includes(optionIndex)).length;
  return Math.round((count / votersForMessage.length) * 100);
};
