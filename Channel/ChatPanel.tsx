// ChatPanel.tsx
import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import { Message } from './slice/disciplineSliceModels';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';
import PinnedMessages from './PinnedMessages';
import { setSelectedDiscipline, setCurrentBlock, getSelectedDiscipline } from '../../root/slice/rootSlice';
import './ChatPanel.css';
import { useDispatch, useSelector } from 'react-redux';
import { BlocksEnum } from '../../root/slice/rootSliceModel';
import { getReplyingToMessageId } from './slice/disciplineSlice';

type Props = {
  messages: Message[];
  onSendMessage: (text: string, files?: File[], replyToId?: number) => void;
  onOpenPollModal: () => void;
  onOpenFilesPanel?: () => void;
  sendingMessageIds: number[];
  selectedMessageIds: number[];
  onToggleMessageSelection: (messageId: number) => void;
  onClearMessageSelection: () => void;
};

const ChatPanel: React.FC<Props> = ({ messages, onSendMessage, onOpenPollModal, onOpenFilesPanel, sendingMessageIds, selectedMessageIds, onToggleMessageSelection, onClearMessageSelection }) => {
  const dispatch = useDispatch();
  const selectedDiscipline = useSelector(getSelectedDiscipline)
  const replyingToMessageId = useSelector(getReplyingToMessageId);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const handleScrollToMessage = useCallback((messageId: number) => {
    const messageElement = messageRefs.current.get(messageId);
    if (messageElement && messagesContainerRef.current) {
      messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      messageElement.classList.add('message-highlight');
      setTimeout(() => {
        messageElement.classList.remove('message-highlight');
      }, 2000);
    }
  }, []);

  const handleScrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, []);

  const setMessageRef = useCallback((messageId: number, element: HTMLDivElement | null) => {
    if (element) {
      messageRefs.current.set(messageId, element);
    } else {
      messageRefs.current.delete(messageId);
    }
  }, []);

  const renderedMessages = useMemo(() => {
    return messages.map(m => (
      <div key={m.id} ref={(el) => setMessageRef(m.id, el)}>
        <MessageItem
          message={m}
          onOpenFilesPanel={onOpenFilesPanel}
          onScrollToMessage={handleScrollToMessage}
          isSending={sendingMessageIds.includes(m.id)}
          isSelected={selectedMessageIds.includes(m.id)}
          onToggleSelection={() => onToggleMessageSelection(m.id)}
        />
      </div>
    ));
  }, [messages, onOpenFilesPanel, handleScrollToMessage, sendingMessageIds, selectedMessageIds, setMessageRef, onToggleMessageSelection]);

  // Автоматическая прокрутка вниз при добавлении нового сообщения
  useEffect(() => {
    if (messagesContainerRef.current && messages.length > 0) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages.length, replyingToMessageId]);

  const goToBack = useCallback(() => {
    dispatch(setSelectedDiscipline("")) // убираем то что в скобках (пр) (лаб)
    dispatch(setCurrentBlock(BlocksEnum.schedule))
  }, [dispatch])

  // Снятие выбора при клике вне сообщений
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.message') && !target.closest('.context-menu')) {
        if (selectedMessageIds.length > 0) {
          onClearMessageSelection();
        }
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [selectedMessageIds.length, onClearMessageSelection]);

  const goToBack = useCallback(() => {
    dispatch(setSelectedDiscipline("")) // убираем то что в скобках (пр) (лаб)
    dispatch(setCurrentBlock(BlocksEnum.schedule))
  }, [dispatch])

  return (
    <div className="chat-panel">
      <div className="panel-header">
        <div className="panel-title">
          <svg className="back-button" onClick={goToBack} version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" viewBox="0 0 96.154 96.154" ><g><path fill="#2c3e50" d="M75.183,0.561L17.578,46.513c-0.951,0.76-0.951,2.367,0,3.126l57.608,45.955c0.689,0.547,1.717,0.709,2.61,0.414 c0.186-0.061,0.33-0.129,0.436-0.186c0.65-0.351,1.057-1.025,1.057-1.765V2.093c0-0.736-0.405-1.414-1.057-1.762 c-0.108-0.059-0.253-0.127-0.426-0.184C76.903-0.15,75.874,0.011,75.183,0.561z"></path></g></svg>

          <span>{selectedDiscipline}</span>
        </div>
      </div>

      <PinnedMessages
        onScrollToMessage={handleScrollToMessage}
        onScrollToBottom={handleScrollToBottom}
        messagesContainerRef={messagesContainerRef}
      />

      <div className="messages-container" ref={messagesContainerRef}>
        {renderedMessages}
      </div>

      <div className="message-input-container">
        <MessageInput
          onSend={onSendMessage}
          onOpenPollModal={onOpenPollModal}
        />
      </div>
    </div>
  );
};

export default ChatPanel;