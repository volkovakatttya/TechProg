// MessageInput.tsx
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocalization } from '../../root/localizations/hooks/useLocalization';
import {
  getReplyingToMessageId,
  getEditingMessageId,
  setReplyingTo,
  setEditingMessage,
} from './slice/disciplineSlice';
import { getUserId } from '../Auth/slice/authSlice';
import './MessageInput.css';
import { useChatContext } from '../../api/hubs/useChatContext';
import { EditMessageDTO } from '../../api/hubs/useChat';

type Props = {
  onSend: (text: string, files?: File[], replyToId?: number) => void;
  onOpenPollModal: () => void;
  disabled?: boolean;
};

const MessageInput: React.FC<Props> = ({ onSend, onOpenPollModal, disabled = true }) => {
  const [text, setText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isAttachingFiles, setIsAttachingFiles] = useState(false);
  const [menuRect, setMenuRect] = useState<DOMRect | null>(null);
  const [hoveredMenu, setHoveredMenu] = useState<'emoji' | 'attachment' | null>(null);
  const { localization } = useLocalization();
  const { messages, chatId, editMessage } = useChatContext();
  const dispatch = useDispatch();

  const replyingToMessageId = useSelector(getReplyingToMessageId);
  const editingMessageId = useSelector(getEditingMessageId);
  const userId = useSelector(getUserId);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const replyingToMessage = useMemo(() => {
    return replyingToMessageId
      ? messages.find(m => m.id === replyingToMessageId)
      : null;
  }, [replyingToMessageId, messages]);

  const editingMessage = useMemo(() => {
    return editingMessageId
      ? messages.find(m => m.id === editingMessageId)
      : null;
  }, [editingMessageId, messages]);

  const replyPreviewContent = useMemo(() => {
    if (!replyingToMessage) return null;

    const senderText = replyingToMessage.senderId === userId
      ? 'Вы'
      : `ID: ${replyingToMessage.senderId}`;

    const textPreview = replyingToMessage.text || (
      replyingToMessage.pollData ? replyingToMessage.pollData.question : ''
    );

    return (
      <div className="reply-preview-content">
        <div className="reply-line-preview"></div>
        <div className="reply-info">
          <span className="reply-sender-preview">{senderText}</span>
          <span className="reply-text-preview">{textPreview}</span>
        </div>
      </div>
    );
  }, [replyingToMessage, userId]);

  const textareaPlaceholder = useMemo(() => {
    return editingMessage
      ? 'Редактировать сообщение...'
      : localization('WriteMessage');
  }, [editingMessage, localization]);

  useEffect(() => {
    if (editingMessage) {
      setText(editingMessage.text || '');
      textareaRef.current?.focus();
    }
  }, [editingMessageId, editingMessage]);

  useEffect(() => {
    const hideOnMouseMove = (e: MouseEvent) => {
      if (!menuRect || !hoveredMenu) return;
      const { left, right, top, bottom } = menuRect;
      if (
        e.clientX < left - 20 ||
        e.clientX > right + 20 ||
        e.clientY < top - 20 ||
        e.clientY > bottom + 20
      ) {
        setHoveredMenu(null);
        setMenuRect(null);
      }
    };

    document.addEventListener('mousemove', hideOnMouseMove);
    return () => document.removeEventListener('mousemove', hideOnMouseMove);
  }, [menuRect, hoveredMenu]);

  const addEmoji = (emoji: string) => {
    setText(prev => prev + emoji);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files);
      console.log('Выбрано файлов:', newFiles.length);

      setAttachedFiles(prev => {
        const updatedFiles = [...(prev || []), ...newFiles];
        console.log('Всего файлов после добавления:', updatedFiles.length);
        return updatedFiles;
      });

      setIsAttachingFiles(true);
      setHoveredMenu(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => {
      const newFiles = prev.filter((_, i) => i !== index);
      if (newFiles.length === 0) {
        setIsAttachingFiles(false);
      }
      return newFiles;
    });
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
    setHoveredMenu(null);
    setMenuRect(null);
  };

  const send = () => {
    const clean = text.trim();

    if (editingMessageId && editingMessage) {
      // Редактирование сообщения - только текст
      if (!clean) return;

      const editMessageDTO: EditMessageDTO = {
        messageId: editingMessageId,
        chatId: chatId,
        newText: clean

      };

      editMessage(editMessageDTO)
      dispatch(setEditingMessage(undefined));
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = '44px';
      }
      return;
    }

    // Отправка нового сообщения или ответа
    if (!clean && attachedFiles.length === 0) return;
    onSend(clean, attachedFiles, replyingToMessageId || undefined);
    if (replyingToMessageId) {
      dispatch(setReplyingTo(undefined));
    }

    setText('');
    setAttachedFiles([]);
    setIsAttachingFiles(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
    }
  };

  const cancelReply = () => {
    dispatch(setReplyingTo(undefined));
  };

  const cancelEdit = () => {
    dispatch(setEditingMessage(undefined));
    setText('');
  };
  const autoResize = () => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height =
      Math.min(textareaRef.current.scrollHeight, 132) + 'px';
  };

  const handleAttachmentMenuSelect = (type: 'file' | 'poll') => {
    setHoveredMenu(null);
    setMenuRect(null);

    if (type === 'file') {
      openFileDialog();
    } else if (type === 'poll') {
      onOpenPollModal();
    }
  };

  return (
    <div className="input-area">
      {replyingToMessage && (
        <div className="reply-preview-input">
          {replyPreviewContent}
          <button className="cancel-reply-btn" onClick={cancelReply}>×</button>
        </div>
      )}

      {editingMessage && (
        <div className="edit-preview-input">
          <span className="edit-label">Редактирование сообщения</span>
          <button className="cancel-edit-btn" onClick={cancelEdit}>×</button>
        </div>
      )}

      {isAttachingFiles && attachedFiles.length > 0 && (
        <div className="attached-files-preview">
          <span className="files-label">{localization('AttachedFiles')}:</span>
          <div className="attached-files-list">
            {attachedFiles.map((file, index) => (
              <div key={index} className="file-preview">
                <span className="file-name">{file.name}</span>
                <button
                  className="remove-file-btn"
                  onClick={() => removeFile(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="custom-textarea">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => {
            setText(e.target.value);
            autoResize();
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={textareaPlaceholder}
          rows={1}
        />

        <div className="textarea-actions">
          <button
            className="attachment-btn"
            onMouseEnter={e => {
              setHoveredMenu('attachment');
              setMenuRect(e.currentTarget.getBoundingClientRect());
            }}
            title={localization('AttachFile')}
            disabled={disabled}
          >
            📎
          </button>

          <button
            className="emoji-btn"
            onMouseEnter={e => {
              setHoveredMenu('emoji');
              setMenuRect(e.currentTarget.getBoundingClientRect());
            }}
            title={localization('Emoji')}
          >
            😊
          </button>

          <button onClick={send} className="send-btn">
            {editingMessage ? '✓' : '➤'}
          </button>
        </div>

        {hoveredMenu === 'emoji' && (
          <div
            className="emoji-picker"
            onMouseEnter={e => setMenuRect(e.currentTarget.getBoundingClientRect())}
          >
            {['😀', '😂', '❤️', '🔥', '👍', '👋', '🎉', '🤔', '👀', '💀'].map(emoji => (
              <button key={emoji} className="emoji-item" onClick={() => addEmoji(emoji)}>
                {emoji}
              </button>
            ))}
          </div>
        )}

        {hoveredMenu === 'attachment' && (
          <div
            className="attachment-menu"
            onMouseEnter={e => setMenuRect(e.currentTarget.getBoundingClientRect())}
          >
            <button
              className="menu-item"
              onClick={() => handleAttachmentMenuSelect('file')}
            >
              <i className="menu-icon">📄</i>
              <span>{localization('Document')}</span>
            </button>
            <button
              className="menu-item"
              onClick={() => handleAttachmentMenuSelect('poll')}
            >
              <i className="menu-icon">📊</i>
              <span>{localization('Poll')}</span>
            </button>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        multiple
      />


    </div>
  );
};

export default MessageInput;