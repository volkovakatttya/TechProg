import React, { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import { Message, FileItem } from './slice/disciplineSliceModels';
import PollMessage from './PollMessage';
import { useSelector, useDispatch } from 'react-redux';
import { getUserId } from '../Auth/slice/authSlice';
import {
  setReplyingTo,
  setEditingMessage,
} from './slice/disciplineSlice';
import './MessageItem.css';
import { PinMessageDTO } from '../../api/hubs/useChat';
import { useChatContext } from '../../api/hubs/useChatContext';

type Props = {
  message: Message;
  onOpenFilesPanel?: () => void;
  onScrollToMessage?: (messageId: number) => void;
  isSending?: boolean;
  isSelected?: boolean;
  onToggleSelection?: () => void;
};

const MessageItem: React.FC<Props> = ({ message, onOpenFilesPanel, onScrollToMessage, isSending, isSelected, onToggleSelection, }) => {

  const [selectedImage, setSelectedImage] = useState<FileItem | null>(null);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [contextMenuRect, setContextMenuRect] = useState<DOMRect | null>(null);

  const userId = useSelector(getUserId);

  const { chatId, messages, pinMessage } = useChatContext();
  const messageRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();

  const isCurrentUserMessage = useMemo(() => {
    return message.senderId === userId;
  }, [message.senderId, userId]);

  const replyToMessage = useMemo(() => {
    if (!message.replyToId) return null;
    return messages.find(m => m.id === message.replyToId);
  }, [message.replyToId, messages]);

  const messageClass = useMemo(() => {
    return isCurrentUserMessage ? 'message my-message' : 'message other-message';
  }, [isCurrentUserMessage]);

  const handleFileClick = useCallback(() => {
    if (onOpenFilesPanel) {
      onOpenFilesPanel();
    }
  }, [onOpenFilesPanel]);

  const handleImageClick = useCallback((file: FileItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage(file);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const formatMessageTime = useCallback((timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  const isImageFile = useCallback((fileName: string) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const lowerFileName = fileName.toLowerCase();
    return imageExtensions.some(ext => lowerFileName.endsWith(ext));
  }, []);

  const renderedFiles = useMemo(() => {
    if (!message.files || message.files.length === 0) return null;
    return (
      <div className="message-files">
        {message.files.map(f => {
          const isImage = isImageFile(f.name);

          return (
            <div
              className={`file-item ${isImage ? 'file-item-image' : ''}`}
              key={f.id}
              onClick={isImage ? (e) => handleImageClick(f, e) : handleFileClick}
            >
              {isImage ? (
                <div className="file-image-preview">
                  <img
                    src={f.url}
                    alt={f.name}
                    className="file-image-thumbnail"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        const fallback = document.createElement('div');
                        fallback.className = 'file-image-fallback';
                        fallback.innerHTML = '📎';
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                  <span className="file-image-name">{f.name}</span>
                </div>
              ) : (
                <>
                  <i className="file-icon">📎</i>
                  <span className="file-name">{f.name}</span>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  }, [message.files, handleFileClick, handleImageClick, isImageFile]);

  const messageContent = useMemo(() => {
    if (message.pollData) {
      return <PollMessage
        message={message} />;
    }

    return (
      <>
        {message.text && <p className="message-text">{message.text}</p>}
        {renderedFiles}
      </>
    );
  }, [message, renderedFiles]);

  const messageTime = useMemo(() =>
    formatMessageTime(message.timestamp),
    [message.timestamp, formatMessageTime]
  );

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuPosition({ x: e.clientX, y: e.clientY });
    setContextMenuVisible(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenuVisible(false);
        setContextMenuRect(null);
      }
    };

    if (contextMenuVisible) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenuVisible]);

  useEffect(() => {
    const hideOnMouseMove = (e: MouseEvent) => {
      if (!contextMenuRect || !contextMenuVisible) return;
      const { left, right, top, bottom } = contextMenuRect;
      if (
        e.clientX < left - 20 ||
        e.clientX > right + 20 ||
        e.clientY < top - 20 ||
        e.clientY > bottom + 20
      ) {
        setContextMenuVisible(false);
        setContextMenuRect(null);
      }
    };

    if (contextMenuVisible) {
      document.addEventListener('mousemove', hideOnMouseMove);
      return () => document.removeEventListener('mousemove', hideOnMouseMove);
    }
  }, [contextMenuRect, contextMenuVisible]);

  const handlePinMessage = useCallback(() => {

    const dto: PinMessageDTO = {
      chatId: chatId,
      messageId: message.id,
      isPinned: !!message.pinnedAt
    };
    pinMessage(dto);
    setContextMenuVisible(false);
  }, [chatId, message.id, message.pinnedAt, pinMessage]);

  const handleReply = useCallback(() => {
    dispatch(setReplyingTo(message.id));
    setContextMenuVisible(false);
  }, [dispatch, message.id]);

  const handleEdit = useCallback(() => {
    if (isCurrentUserMessage) {
      dispatch(setEditingMessage(message.id));
    }
    setContextMenuVisible(false);
  }, [dispatch, message.id, isCurrentUserMessage]);

  const handleClickOnReply = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (message.replyToId && onScrollToMessage) {
      onScrollToMessage(message.replyToId);
    }
  }, [message.replyToId, onScrollToMessage]);

  const handleSelect = useCallback(() => {
    if (onToggleSelection) {
      onToggleSelection();
    }
    setContextMenuVisible(false);
  }, [onToggleSelection]);

  const replyPreviewContent = useMemo(() => {
    if (!replyToMessage) return { senderText: '', contentText: '' };

    const senderText = replyToMessage.senderId === userId
      ? 'Вы'
      : `ID: ${replyToMessage.senderId}`;

    const contentText = replyToMessage.text ||
      (replyToMessage.pollData ? replyToMessage.pollData.question : '');

    return { senderText, contentText };
  }, [replyToMessage, userId]);

  const messageContainerClass = useMemo(() => {
    let classes = messageClass;
    if (isSelected) {
      classes += ' message-selected';
    }
    if (isSending) {
      classes += ' message-sending';
    }
    return classes;
  }, [messageClass, isSelected, isSending]);

  return (
    <>
      <div
        ref={messageRef}
        className={messageContainerClass}
        onContextMenu={handleContextMenu}
      >
        {!isCurrentUserMessage && (
          <div className="sender-info">
            <span className="sender-name">Отправитель ID: {message.senderId}</span>
          </div>
        )}

        <div className="message-container">
          {replyToMessage && (
            <div className="reply-preview" onClick={handleClickOnReply}>
              <div className="reply-line"></div>
              <div className="reply-content">
                <span className="reply-sender">
                  {replyPreviewContent.senderText}
                </span>
                <span className="reply-text">
                  {replyPreviewContent.contentText}
                </span>
              </div>
            </div>
          )}

          <div className="message-content">
            {messageContent}
          </div>
          <div className="message-time">
            {messageTime}
            {message.editedAt && (
              <span className="edited-time"> (изм.)</span>
            )}
            {message.pinnedAt && (
              <span className="pinned-indicator"> 📌</span>
            )}
          </div>
        </div>
      </div>

      {contextMenuVisible && (
        <div
          ref={contextMenuRef}
          className="context-menu"
          style={{
            position: 'fixed',
            left: `${contextMenuPosition.x}px`,
            top: `${contextMenuPosition.y}px`,
            zIndex: 1000
          }}
          onMouseEnter={(e) => setContextMenuRect(e.currentTarget.getBoundingClientRect())}
        >
          <button className="context-menu-item" onClick={handlePinMessage}>
            {message.pinnedAt ? '📌 Открепить' : '📌 Закрепить'}
          </button>
          <button className="context-menu-item" onClick={handleReply}>
            💬 Ответить
          </button>
          {isCurrentUserMessage && (
            <button className="context-menu-item" onClick={handleEdit}>
              ✏️ Редактировать
            </button>
          )}
          <button className="context-menu-item" onClick={handleSelect}>
            {isSelected ? '☑️ Снять выбор' : '☐ Выбрать'}
          </button>
        </div>
      )}

      {selectedImage && (
        <div className="image-modal-overlay" onClick={handleCloseModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage.url}
              alt={selectedImage.name}
              className="full-size-image"
            />
            <button
              className="close-modal-btn"
              onClick={handleCloseModal}
              aria-label="Закрыть"
            >
              ×
            </button>
            <div className="image-modal-footer">
              <span className="image-file-name">{selectedImage.name}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(MessageItem);