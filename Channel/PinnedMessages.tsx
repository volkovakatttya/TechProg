import React, { useMemo, useCallback, useState, useEffect } from 'react';
import './PinnedMessages.css';
import { useChatContext } from '../../api/hubs/useChatContext';

type Props = {
    onScrollToMessage: (messageId: number) => void;
    onScrollToBottom: () => void;
    messagesContainerRef?: React.RefObject<HTMLDivElement | null>;
};

const PinnedMessages: React.FC<Props> = ({ onScrollToMessage }) => {
    const [viewedPinnedIndex, setViewedPinnedIndex] = useState(0);
    const { messages } = useChatContext();
    const pinnedMessages = useMemo(() => {
        return messages
            .filter(m => m.pinnedAt)
            .sort((a, b) => {
                const timeA = new Date(a.timestamp).getTime();
                const timeB = new Date(b.timestamp).getTime();
                return timeB - timeA; // Последнее отправленное первым
            });
    }, [messages]);

    // Сброс индекса при изменении списка закрепленных сообщений
    useEffect(() => {
        if (viewedPinnedIndex >= pinnedMessages.length && pinnedMessages.length > 0) {
            setViewedPinnedIndex(0);
        }
    }, [pinnedMessages.length, viewedPinnedIndex]);


    const currentPinnedMessage = useMemo(() => {
        if (pinnedMessages.length === 0) return null;
        // Если индекс больше или равен длине, показываем первое (последнее по времени)
        if (viewedPinnedIndex >= pinnedMessages.length) {
            return pinnedMessages[0] || null;
        }
        return pinnedMessages[viewedPinnedIndex] || null;
    }, [pinnedMessages, viewedPinnedIndex]);

    const handleClick = useCallback(() => {
        if (!currentPinnedMessage) return;

        // 1. Прокручиваемся к текущему закрепленному сообщению
        onScrollToMessage(currentPinnedMessage.id);

        // 2. Вычисляем следующий индекс для отображения
        const nextIndex = (viewedPinnedIndex + 1) % pinnedMessages.length;

        // 3. Переходим к следующему закрепленному сообщению
        setViewedPinnedIndex(nextIndex);

    }, [currentPinnedMessage, onScrollToMessage, viewedPinnedIndex, pinnedMessages.length]);

    if (!currentPinnedMessage) {
        return null;
    }

    const previewText = currentPinnedMessage.text ||
        (currentPinnedMessage.pollData ? currentPinnedMessage.pollData.question : 'Сообщение');

    return (
        <div className="pinned-messages-container" onClick={handleClick}>
            <div className="pinned-icon">📌</div>
            <div className="pinned-content">
                <div className="pinned-label">Закрепленное сообщение</div>
                <div className="pinned-preview">{previewText}</div>
            </div>
            {pinnedMessages.length > 1 && (
                <div className="pinned-count">{pinnedMessages.length}</div>
            )}
        </div>
    );
};

export default PinnedMessages;

