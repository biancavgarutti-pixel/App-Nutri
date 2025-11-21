import React, { useState, useEffect, useRef } from 'react';
import { Message, User } from '../types';
import { Send, Bot } from 'lucide-react';

interface ChatProps {
  currentUser: User;
  users: User[];
  messages: Message[];
  onSendMessage: (text: string) => void;
}

const Chat: React.FC<ChatProps> = ({ currentUser, users, messages, onSendMessage }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onSendMessage(inputValue);
    setInputValue('');
  };

  const getUser = (userId: string) => users.find(u => u.id === userId) || { name: 'Desconhecido', avatar: '' };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] bg-darker rounded-3xl overflow-hidden border border-white/5">
      {/* Chat Header */}
      <div className="bg-card p-4 border-b border-white/5 flex items-center justify-between shrink-0">
        <div>
          <h2 className="font-bold text-white text-lg">Chat do Esquadrão</h2>
          <p className="text-xs text-emerald-400 flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            {users.length} membros online
          </p>
        </div>
        <div className="flex -space-x-2">
          {users.slice(0, 4).map(u => (
            <img key={u.id} src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full border-2 border-card" />
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        {messages.map((msg) => {
          const isMe = msg.userId === currentUser.id;
          const user = getUser(msg.userId);
          
          if (msg.isSystem) {
             return (
                 <div key={msg.id} className="flex justify-center my-4">
                     <span className="bg-emerald-500/10 text-emerald-400 text-xs py-1 px-3 rounded-full border border-emerald-500/20">
                         {msg.text}
                     </span>
                 </div>
             )
          }

          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              {!isMe && (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full mr-2 self-end mb-1" />
              )}
              <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                {!isMe && <span className="text-xs text-gray-400 ml-1 mb-1">{user.name}</span>}
                <div 
                  className={`p-3 rounded-2xl text-sm leading-relaxed ${
                    isMe 
                      ? 'bg-emerald-600 text-white rounded-br-none' 
                      : 'bg-card text-gray-200 rounded-bl-none border border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-600 mt-1 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-3 bg-card border-t border-white/5 shrink-0">
        <div className="flex items-center gap-2 bg-darker p-1.5 rounded-full border border-white/10 focus-within:border-emerald-500/50 transition-colors">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Compartilhe seu progresso..."
            className="flex-1 bg-transparent text-white px-4 py-2.5 focus:outline-none placeholder-gray-500 text-sm"
          />
          <button 
            type="submit"
            disabled={!inputValue.trim()}
            className="p-2.5 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;