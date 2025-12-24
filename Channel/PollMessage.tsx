// PollMessage.tsx
import React, { useMemo, useCallback } from 'react';
import { Message } from './slice/disciplineSliceModels';
import { useDispatch, useSelector } from 'react-redux';
import { vote, submitVote, togglePollInfo, getPollVotes } from './slice/disciplineSlice';
import { calculatePercentage } from './slice/disciplineSliceHelpers';
import { useLocalization } from '../../root/localizations/hooks/useLocalization';
import './PollMessage.css';

type Props = {
  message: Message;
};

const PollMessage: React.FC<Props> = ({ message }) => {
  const dispatch = useDispatch();
  const pollVotes = useSelector(getPollVotes);
  const myVote = pollVotes[message.id];
  const hasVoted = myVote?.hasVoted;
  const { localization } = useLocalization();
  const pollData = message.pollData;

  const handleInfoButtonClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (pollData?.additionalInfo) {
      dispatch(togglePollInfo(message.id));
    }
  }, [dispatch, message.id, pollData?.additionalInfo]);

  const renderInfoButton = useMemo(() => {
    if (!pollData?.additionalInfo) return null;

    return (
      <button
        className="poll-info-btn"
        onClick={handleInfoButtonClick}
        title={localization("AdditionalInfo")}
      >
        ⓘ
      </button>
    );
  }, [pollData?.additionalInfo, handleInfoButtonClick, localization]);

  const getOptionClass = useCallback((index: number, selected: boolean) => {
    let cls = 'poll-option-item';

    if (hasVoted && pollData?.type === 'quiz') {
      if (index === pollData.correctAnswer) cls += ' correct';
      if (selected && index !== pollData.correctAnswer) cls += ' incorrect';
    } else if (selected) {
      cls += ' selected';
    }

    return cls;
  }, [hasVoted, pollData]);

  const handleOptionClick = useCallback((index: number) => {
    if (hasVoted && pollData?.type !== 'multiple') return;
    dispatch(vote({ messageId: message.id, optionIndex: index }));
  }, [dispatch, message.id, hasVoted, pollData?.type]);

  //рендеринг опций
  const renderOptions = useMemo(() => {
    if (!pollData?.options) return null;

    return pollData.options.map((option, index) => {
      const selected = myVote?.selectedOptions.includes(index) || false;
      const percent = hasVoted ? calculatePercentage(pollVotes, message.id, index) : null;
      const optionClass = getOptionClass(index, selected);
      const isDisabled = hasVoted && pollData?.type !== 'multiple';

      return (
        <button
          key={index}
          className={optionClass}
          onClick={() => handleOptionClick(index)}
          disabled={isDisabled}
        >
          <div className="poll-option-text">
            <span className="poll-option-label">{option}</span>
            {percent !== null && <span className="poll-percent">{percent}%</span>}
          </div>
          {hasVoted && percent !== null && (
            <div className="poll-bar">
              <div className="poll-bar-fill" style={{ width: `${percent}%` }} />
            </div>
          )}
        </button>
      );
    });
  }, [pollData, myVote, hasVoted, pollVotes, message.id, getOptionClass, handleOptionClick]);

  // обработчик для кнопки голосования (multiple choice)
  const handleSubmitVote = useCallback(() => {
    dispatch(submitVote({ messageId: message.id }));
  }, [dispatch, message.id]);

  // рендеринг кнопки голосования для multiple choice
  const renderSubmitVoteButton = useMemo(() => {
    if (!pollData || pollData.type !== 'multiple' || hasVoted) return null;

    const selectedCount = myVote?.selectedOptions.length || 0;
    if (selectedCount === 0) return null;

    return (
      <button
        onClick={handleSubmitVote}
        className="submit-vote-btn"
      >
        {localization('Vote')}
      </button>
    );
  }, [pollData, hasVoted, myVote?.selectedOptions.length, handleSubmitVote, localization]);

  return (
    <div className="poll-message">
      <div className="poll-header">
        <p className="poll-question">{pollData?.question}</p>
        {renderInfoButton}
      </div>

      <div className="poll-options-list">
        {renderOptions}
      </div>

      {renderSubmitVoteButton}
    </div>
  );
};

export default React.memo(PollMessage);