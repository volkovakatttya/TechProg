import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './DisciplineChannelContainer.css';
import ChatPanel from './ChatPanel';
import FilesPanel from './FilesPanel';
import CreatePollModal from './CreatePollModal';
import { createPoll, getShowPollInfo, togglePollInfo } from './slice/disciplineSlice';
import { PollData } from './slice/disciplineSliceModels';
import { useLocalization } from '../../root/localizations/hooks/useLocalization';
import { getUserId } from '../Auth/slice/authSlice';
import { ChatMessageDTO } from '../../api/hubs/useChat';
import { useChatContext } from '../../api/hubs/useChatContext';


const DisciplineChannel: React.FC = () => {
  const dispatch = useDispatch();
  const [isFilesOpen, setIsFilesOpen] = useState(true);
  const [chatWidth, setChatWidth] = useState(70);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const isResizing = useRef(false);
  const showPollInfo = useSelector(getShowPollInfo);
  const userId = useSelector(getUserId);
  const { localization } = useLocalization();
  const { chatId, messages, send } = useChatContext();
  const [sendingMessageIds] = useState<number[]>([]);
  const [selectedMessageIds, setSelectedMessageIds] = useState<number[]>([]);

  const startResizing = useCallback((e: React.MouseEvent) => {
    if (!isFilesOpen) return;
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
  }, [isFilesOpen]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current || !chatContainerRef.current) return;
      const containerRect = chatContainerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      if (newWidth >= 30 && newWidth <= 80) setChatWidth(newWidth);
    };

    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = 'default';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isFilesOpen]);

  const toggleFilesPanel = useCallback(() => {
    setIsFilesOpen(prev => !prev);
    if (isFilesOpen) setChatWidth(100);
  }, [isFilesOpen]);

  const handleSendMessage = useCallback((text: string, files?: File[], replyToId?: number) => {
    // const fileItems = (files || []).map((file, i) => ({
    //   id: `attached-${Date.now()}-${i}`,
    //   name: file.name,
    //   type: file.type,
    //   size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
    //   url: URL.createObjectURL(file)
    // }));

    const newMessage: ChatMessageDTO = {
      chatId: chatId,
      senderId: userId,
      text: text.trim(),
      replyToId: replyToId
    };

    // setSendingMessageIds(prev => [...prev, messageId]);
    send(newMessage);

    // setSendingMessageIds(prev => prev.filter(id => id !== messageId));
  }, [chatId, send, userId]);

  const toggleMessageSelection = useCallback((messageId: number) => {
    setSelectedMessageIds(prev => {
      const index = prev.indexOf(messageId);
      if (index === -1) {
        return [...prev, messageId];
      } else {
        const newSelected = [...prev];
        newSelected.splice(index, 1);
        return newSelected;
      }
    });
  }, []);

  const clearMessageSelection = useCallback(() => {
    setSelectedMessageIds([]);
  }, []);

  const handleCreatePoll = useCallback((poll: PollData) => {
    const pollMessage: PollData = {
      question: poll.question,
      options: poll.options,
      type: poll.type,
      correctAnswer: poll.correctAnswer ?? undefined,
      additionalInfo: poll.additionalInfo ?? undefined
    };

    dispatch(createPoll({
      poll: pollMessage,
    }));

    setIsPollModalOpen(false);
  }, [dispatch]);

  const openFilesPanel = useCallback(() => {
    if (!isFilesOpen) {
      setIsFilesOpen(true);
      setChatWidth(70);
    }
  }, [isFilesOpen]);

  const handleOpenPollModal = useCallback(() => {
    setIsPollModalOpen(true);
  }, []);

  const handleClosePollModal = useCallback(() => {
    setIsPollModalOpen(false);
  }, []);

  const handleClosePollInfo = useCallback(() => {
    dispatch(togglePollInfo(0));
  }, [dispatch]);

  const filesForPanel = useMemo(() => {
    return messages.flatMap(msg => msg.files || []);
  }, [messages]);

  const currentPollInfo = useMemo(() => {
    if (!showPollInfo) return null;
    return messages.find(m => m.id.toString() === showPollInfo)?.pollData?.additionalInfo;
  }, [messages, showPollInfo]);


  return (
    <div className="discipline-channel">
      <div
        className="channel-container"
        ref={chatContainerRef}
        style={{ '--chat-width': `${chatWidth}%` } as React.CSSProperties}
      >

        <div className="chat-panel" style={{ width: `${chatWidth}%` }}>
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            onOpenPollModal={handleOpenPollModal}
            onOpenFilesPanel={openFilesPanel}
            sendingMessageIds={sendingMessageIds}
            selectedMessageIds={selectedMessageIds}
            onToggleMessageSelection={toggleMessageSelection}
            onClearMessageSelection={clearMessageSelection}
          />
        </div>

        {isFilesOpen && <div className="resize-handle" onMouseDown={startResizing} />}

        <div className="files-panel" style={{ width: isFilesOpen ? `${100 - chatWidth}%` : '0' }}>
          <FilesPanel
            files={filesForPanel}
            isOpen={isFilesOpen}
            onClose={toggleFilesPanel}
          />
        </div>
      </div>

      <CreatePollModal
        isOpen={isPollModalOpen}
        onClose={handleClosePollModal}
        onCreate={handleCreatePoll}
      />

      {showPollInfo && (
        <div
          className="poll-info-overlay"
          onClick={handleClosePollInfo}
        >
          <div
            className="poll-info-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-poll-info-btn"
              onClick={handleClosePollInfo}
            >
              <i className="icon">×</i>
            </button>
            <h4>{localization('AdditionalInfo')}</h4>
            <p>{currentPollInfo}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisciplineChannel;
