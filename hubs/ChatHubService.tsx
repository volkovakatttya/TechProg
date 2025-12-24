import {
    HubConnection,
    HubConnectionBuilder,
    HubConnectionState,
} from "@microsoft/signalr";
import { Message } from "../../components/Channel/slice/disciplineSliceModels";
import { EditMessageDTO, PinMessageDTO } from "./useChat";

export interface ChatDTO {
    id: number;
    universityGroupId: number;
    nameDiscipline: string;
}

export type OnChatMessage = (message: Message) => void;

export class ChatHubService {
    private url = "http://localhost:5000/hubs/chatHub"
    private connection: HubConnection | null = null;

    private messageSubscribers: OnChatMessage[] = [];
    private historySubscribers: ((messages: Message[]) => void)[] = [];
    private editedSubscribers: OnChatMessage[] = [];
    private pinnedSubscribers: OnChatMessage[] = [];

    private reconnectTimeout = 3000;
    private isStarting = false;

    constructor() {
        this.connection = new HubConnectionBuilder()
            .withUrl(this.url)
            .withAutomaticReconnect()
            .build();

        this.connection.serverTimeoutInMilliseconds = 240000;

        this.connection.on("ReceiveMessage", this.handleMessage);
        this.connection.on("ReceiveHistory", this.handleHistory);
        this.connection.on("MessageEdited", this.handleEditedMessage);
        this.connection.on("MessagePinned", this.handlePinnedMessage);
    }

    /**
     * Подключает SignalR (без повторов, если уже подключено)
     */
    async start() {
        if (!this.connection) return;

        if (
            this.connection.state === HubConnectionState.Connected ||
            this.isStarting
        ) {
            return;
        }

        try {
            this.isStarting = true;
            await this.connection.start(); // <-- Промис резолвится, но соединение может быть не готово
            console.log("ChatHub connected");
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err: unknown) {
            // ...
        } finally {
            this.isStarting = false;
        }
    }

    /**
     * Отключение
     */
    async stop() {
        try {
            await this.connection?.stop();
        } catch (e) {
            console.error("Error stopping ChatHub:", e);
        }
    }

    /**
     * Обработчик входящих сообщений
     */
    private handleMessage = (msg: Message) => {
        try {
            for (const s of this.messageSubscribers) s(msg);
        } catch (e) {
            console.error("Message handler error:", e);
        }
    };

    /**
     * Пользователь входит в чат (просит историю у сервера)
     */
    async joinChat(chatDTO: ChatDTO) {
        if (!this.connection) return;
        return this.connection?.invoke("JoinChat", chatDTO);
    }

    /**
     * Получает историю от сервера
     */
    private handleHistory = (messages: Message[]) => {
        this.historySubscribers.forEach(s => s(messages));
    };

    async editMessage(dto: EditMessageDTO) {
        if (!this.connection) return;
        return this.connection.invoke("EditMessage", dto);
    }

    async pinMessage(dto: PinMessageDTO) {
        if (!this.connection) return;
        return this.connection.invoke("PinMessage", dto);
    }

    private handleEditedMessage = (msg: Message) => {
        try {
            this.editedSubscribers.forEach(s => s(msg));
        } catch (e) {
            console.error("Edited message handler error:", e);
        }
    };

    private handlePinnedMessage = (msg: Message) => {
        try {
            this.pinnedSubscribers.forEach(s => s(msg));
        } catch (e) {
            console.error("Pinned message handler error:", e);
        }
    };

    /**
     * Отправка сообщения на сервер
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async sendMessage(dto: any) {
        if (!this.connection) return;
        return this.connection.invoke("SendMessage", dto);
    }



    /**
     * Подписка на новые сообщения
     */
    subscribeOnMessage(subscriber: OnChatMessage) {
        this.messageSubscribers.push(subscriber);

        return () => this.unsubscribeFromMessage(subscriber);
    }

    /**
     * Отписка
     */
    unsubscribeFromMessage(subscriber: OnChatMessage) {
        this.messageSubscribers = this.messageSubscribers.filter(
            (s) => s !== subscriber
        );
    }
    subscribeOnEditedMessage(subscriber: OnChatMessage) {
        this.editedSubscribers.push(subscriber);

        return () => this.unsubscribeFromEditedMessage(subscriber);
    }

    unsubscribeFromEditedMessage(subscriber: OnChatMessage) {
        this.editedSubscribers = this.editedSubscribers.filter(
            s => s !== subscriber
        );
    }

    subscribeOnPinnedMessage(subscriber: OnChatMessage) {
        this.pinnedSubscribers.push(subscriber);

        return () => this.unsubscribeFromPinnedMessage(subscriber);
    }

    unsubscribeFromPinnedMessage(subscriber: OnChatMessage) {
        this.pinnedSubscribers = this.pinnedSubscribers.filter(
            s => s !== subscriber
        );
    }
    subscribeOnHistory(subscriber: (messages: Message[]) => void) {
        this.historySubscribers.push(subscriber);
        return () => this.unsubscribeFromHistory(subscriber);
    }

    unsubscribeFromHistory(subscriber: (messages: Message[]) => void) {
        this.historySubscribers = this.historySubscribers.filter(s => s !== subscriber);
    }
}

// Экспорт готового экземпляра
export const chatHub = new ChatHubService();
