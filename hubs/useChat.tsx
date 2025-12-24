import { createContext, useEffect, useState } from "react";
import { ChatDTO, chatHub } from "./ChatHubService";
import { getSelectedDiscipline } from "../../root/slice/rootSlice";
import { useSelector } from "react-redux";
import { getUniversityGroup } from "../../components/Auth/slice/authSlice";
import { Message } from "../../components/Channel/slice/disciplineSliceModels";

export type ChatMessageDTO = {
    chatId: number
    senderId: number
    text: string
    editedAt?: string;
    pinnedAt?: string;
    replyToId?: number;
}

export type EditMessageDTO = {
    chatId: number;
    messageId: number;
    newText: string;
};

export type PinMessageDTO = {
    chatId: number;
    messageId: number;
    isPinned: boolean;
}

export const ChatContext = createContext<ReturnType<typeof useChat> | null>(null);

export function useChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [chatId, setChatId] = useState<number>(0)

    const selectedDiscipline = useSelector(getSelectedDiscipline)
    const universityGroup = useSelector(getUniversityGroup);
    useEffect(() => {
        const connectAndJoin = async () => {
            try {
                await chatHub.start();
                const chat: ChatDTO = {
                    id: chatId,
                    universityGroupId: universityGroup.id,
                    nameDiscipline: selectedDiscipline
                };
                // Только после успешного start(), пытаемся присоединиться к чату
                setChatId(await chatHub.joinChat(chat));

            } catch (error) {
                console.error("Не удалось подключиться или войти в чат:", error);
            }
        };

        connectAndJoin();

        const unsubHistory = chatHub.subscribeOnHistory((history) => {
            setMessages(history);
        });

        const unsubMessages = chatHub.subscribeOnMessage((msg) => {
            if (msg.chatId === chatId) {
                setMessages(prev => [...prev, msg]);
            }
        });

        const unsubEdit = chatHub.subscribeOnEditedMessage((updated) => {
            setMessages(prev =>
                prev.map(m => m.id === updated.id ? updated : m)
            );
        });

        const unsubPin = chatHub.subscribeOnPinnedMessage((updated) => {
            setMessages(prev =>
                prev.map(m => m.id === updated.id ? updated : m)
            );
        });

        return () => {
            unsubHistory();
            unsubMessages();
            unsubEdit();
            unsubPin();
        };
    }, [chatId, selectedDiscipline, universityGroup.id]);

    const send = (dto: ChatMessageDTO) =>
        chatHub.sendMessage(dto);

    const editMessage = (dto: EditMessageDTO) =>
        chatHub.editMessage(dto);

    const pinMessage = (dto: PinMessageDTO) =>
        chatHub.pinMessage(dto);

    return { messages, chatId, send, editMessage, pinMessage };
}