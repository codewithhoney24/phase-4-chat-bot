'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useChatKit } from '@/contexts/ChatKitContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageCircle, Users, Plus, X, Sparkles } from 'lucide-react';

interface ChatInterfaceProps {
  userId: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ userId }) => {
  const { 
    session,
    messages, 
    rooms, 
    currentRoomId,
    sendMessage, 
    createNewChat, 
    loadRoomMessages,
    isPending 
  } = useChatKit();

  const [messageText, setMessageText] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    
    const currentMessage = messageText;
    setMessageText('');
    await sendMessage(currentMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (isPending) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-400">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-black p-8">
        <div className="text-center bg-gray-900/50 backdrop-blur-xl rounded-3xl border border-amber-500/20 p-8">
          <Sparkles className="w-16 h-16 mx-auto mb-4 text-amber-400" />
          <p className="text-amber-400 mb-6 text-lg font-bold">Please log in to use chat</p>
          <Button 
            onClick={() => window.location.href = '/login'} 
            className="bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold"
          >
            Login Now
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-gray-900 to-black">
      {/* Header */}
      <div className="p-4 border-b border-amber-500/10 bg-black/20 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/50">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">AI Finance Assistant</h3>
              <p className="text-[10px] text-amber-500/60 uppercase font-black">Intelligent Chat</p>
            </div>
          </div>
          
          <Button
            onClick={createNewChat}
            size="sm"
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-black font-bold text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            New Chat
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-amber-500/30" />
              <h4 className="text-lg font-bold text-amber-400 mb-2">Welcome to Finance Buddy!</h4>
              <p className="text-amber-300/60 text-sm mb-4">Your AI assistant for financial management</p>
              <div className="max-w-md mx-auto text-left space-y-2 text-xs text-amber-400/50">
                <p>💬 Try asking:</p>
                <p className="pl-4">• "Show my pending tasks"</p>
                <p className="pl-4">• "What's my finance summary?"</p>
                <p className="pl-4">• "Show tasks by category"</p>
                <p className="pl-4">• "How much did I spend?"</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-black rounded-br-none'
                      : 'bg-white/5 backdrop-blur-xl text-amber-100 border border-amber-500/10 rounded-bl-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                  <div
                    className={`text-[9px] mt-2 ${
                      message.role === 'user' ? 'text-black/60' : 'text-amber-500/40'
                    }`}
                  >
                    {new Date(message.timestamp).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-amber-500/10 bg-black/20 backdrop-blur-xl">
        {/* Quick Action Buttons */}
        <div className="mb-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMessageText('show my pending tasks');
              setTimeout(() => handleSendMessage(), 100);
            }}
            className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10"
          >
            📋 Pending Tasks
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMessageText('finance summary');
              setTimeout(() => handleSendMessage(), 100);
            }}
            className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10"
          >
            💰 Summary
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMessageText('show tasks by category');
              setTimeout(() => handleSendMessage(), 100);
            }}
            className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10"
          >
            📂 Categories
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMessageText('help');
              setTimeout(() => handleSendMessage(), 100);
            }}
            className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10"
          >
            ❓ Help
          </Button>
        </div>

        {/* Message Input */}
        <div className="flex gap-2">
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about your finances..."
            className="bg-white/5 border-amber-400/20 rounded-xl focus:border-amber-400/50 text-white placeholder:text-amber-500/30 text-sm"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-black rounded-xl shadow-lg shadow-amber-500/30 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-[9px] text-amber-500/30 mt-2 text-center font-bold">
          ⚡ Powered by FinanceTodo AI Engine
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;