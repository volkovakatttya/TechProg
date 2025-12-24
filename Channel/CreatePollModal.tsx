// CreatePollModal.tsx
import React, { useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setPollForm, resetPollForm, getPollForm } from './slice/disciplineSlice';
import { PollData } from './slice/disciplineSliceModels';
import { useLocalization } from '../../root/localizations/hooks/useLocalization';
import './CreatePollModal.css';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (poll: PollData) => void;
};

const CreatePollModal: React.FC<Props> = ({ isOpen, onClose, onCreate }) => {
  const dispatch = useDispatch();
  const form = useSelector(getPollForm);
  const { localization } = useLocalization();
  const [error, setError] = useState(''); 


  const updatePollOption = useCallback((index: number, value: string) => {
    const newOptions = [...form.options];
    newOptions[index] = value;
    dispatch(setPollForm({ options: newOptions }));
    setError('');
  }, [dispatch, form.options])

  const addPollOption = useCallback(() => {
    dispatch(setPollForm({ options: [...form.options, ''] }));
    setError('');
  }, [dispatch, form.options]);

  const removePollOption = useCallback((index: number) => {
    if (form.options.length > 2) {
      const newOptions = form.options.filter((_, i) => i !== index);
      dispatch(setPollForm({ options: newOptions }));
      setError('');
    }
  }, [dispatch, form.options]);

  const handlePollTypeChange = useCallback((type: PollData['type']) => {
    dispatch(setPollForm({
      type,
      correctAnswer: type !== 'quiz' ? null : form.correctAnswer
    }));
    setError('');
  }, [dispatch, form.correctAnswer]);

  const createPoll = useCallback(() => {
    const validOptions = form.options.filter(opt => opt.trim());

    if (form.question.trim() && validOptions.length >= 2) {
      const poll: PollData = {
        question: form.question,
        options: validOptions,
        type: form.type,
        correctAnswer: form.type === 'quiz' ? (form.correctAnswer ?? undefined) : undefined,
        additionalInfo: form.additionalInfo.trim() || undefined
      };

      onCreate(poll);
      dispatch(resetPollForm());
      onClose();
      setError('');
    } else {
      setError(localization('AtLeastTwoOptions'));
    }
  }, [dispatch, form, onCreate, onClose, localization]);

  const pollOptions = useMemo(() => {
    return form.options.map((option, index) => (
      <div key={index} className="poll-option">
        <input
          type="text"
          value={option}
          onChange={(e) => updatePollOption(index, e.target.value)}
          placeholder={localization('AddAnswer')}
        />
        {form.options.length > 2 && (
          <button 
            className="remove-option-btn"
            onClick={() => removePollOption(index)}
          >
            ×
          </button>
        )}
      </div>
    ));
  }, [form.options, updatePollOption, removePollOption, localization]);

  const selectOptions = useMemo(() => {
    return form.options.map((option, index) => (
      <option key={index} value={index} disabled={!option.trim()}>
        {option || `${localization('Option')} ${index + 1}`}
      </option>
    ));
  }, [form.options, localization]);


  if (!isOpen) return null;

  return (
    <div className="poll-modal-overlay">
      <div className="poll-modal">
        <div className="poll-header">
          <h3>{localization('CreatePoll')}</h3>
          <button className="close-btn" onClick={onClose}>
            <i className="icon">×</i>
          </button>
        </div>

        <div className="poll-section">
          <label>{localization('SelectPollType')}</label>
          <div className="poll-type-selector">
            <button
              className={`poll-type-btn ${form.type === 'single' ? 'active' : ''}`}
              onClick={() => handlePollTypeChange('single')}
            >
              {localization('SingleChoice')}
            </button>
            <button
              className={`poll-type-btn ${form.type === 'multiple' ? 'active' : ''}`}
              onClick={() => handlePollTypeChange('multiple')}
            >
              {localization('MultipleChoice')}
            </button>
            <button
              className={`poll-type-btn ${form.type === 'quiz' ? 'active' : ''}`}
              onClick={() => handlePollTypeChange('quiz')}
            >
              {localization('QuizMode')}
            </button>
          </div>
        </div>

        {form.type === 'quiz' && (
          <div className="poll-section">
            <label>{localization('CorrectAnswer')}:</label>
            <select
              className="correct-answer-select"
              value={form.correctAnswer ?? ''}
              onChange={(e) => {
                dispatch(setPollForm({
                  correctAnswer: e.target.value ? Number(e.target.value) : null
                }));
                setError('');
              }}
            >
              <option value="">{localization('SelectCorrectOption')}</option>
              {selectOptions}
            </select>
          </div>
        )}

        <div className="poll-section">
          <label>{localization('Question')}:</label>
          <input
            type="text"
            className="poll-question-input"
            value={form.question}
            onChange={(e) => {
              dispatch(setPollForm({ question: e.target.value }));
              setError('');
            }}
            placeholder={localization('EnterQuestion')}
          />
        </div>

        <div className="poll-section">
          <label>{localization('AnswerOptions')}:</label>
          <div className="poll-options">
            {pollOptions}
          </div>
          <button className="add-option-btn" onClick={addPollOption}>
            + {localization('AddOption')}
          </button>
        </div>

        <div className="poll-section">
          <label>{localization('AdditionalInfo')}:</label>
          <textarea
            className="poll-info"
            placeholder={localization('OptionalField')}
            rows={3}
            value={form.additionalInfo}
            onChange={(e) => {
              dispatch(setPollForm({ additionalInfo: e.target.value }));
              setError('');
            }}
          />
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="poll-actions">
          <button className="cancel-btn" onClick={onClose}>
            {localization('Cancel')}
          </button>
          <button className="create-poll-btn" onClick={createPoll}>
            {localization('CreatePoll')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(CreatePollModal);