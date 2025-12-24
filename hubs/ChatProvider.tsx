import { ChatContext, useChat } from "./useChat";


export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const chat = useChat();
    return (
        <ChatContext.Provider value={chat}>
            {children}
        </ChatContext.Provider>
    );
};