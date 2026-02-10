'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  X, Send, Sparkles, MessageCircle, Clock, Plus, HelpCircle, 
  TrendingUp, ShoppingCart, PiggyBank, Briefcase, CreditCard, 
  Home, GraduationCap, Heart, Coffee, CheckCircle, Circle,
  Trash2, Calendar, DollarSign, Tag, Mic, Lightbulb
} from 'lucide-react';
import { useChatKit } from "@/contexts/ChatKitContext";

const FINANCE_CATEGORIES = {
  Income: { icon: TrendingUp, label: 'Income', color: 'text-green-500' },
  Expense: { icon: ShoppingCart, label: 'Expense', color: 'text-red-500' },
  Savings: { icon: PiggyBank, label: 'Savings', color: 'text-blue-500' },
  Investment: { icon: Briefcase, label: 'Investment', color: 'text-purple-500' },
  Bill: { icon: CreditCard, label: 'Bill', color: 'text-orange-500' },
  Debt: { icon: Home, label: 'Debt', color: 'text-rose-500' },
  Education: { icon: GraduationCap, label: 'Education', color: 'text-indigo-500' },
  Health: { icon: Heart, label: 'Health', color: 'text-pink-500' },
  Entertainment: { icon: Coffee, label: 'Entertainment', color: 'text-amber-500' },
};

interface ChatWidgetProps {
  onClose?: () => void;
}

const ChatKitWidget: React.FC<ChatWidgetProps> = ({ onClose }) => {
  const [inputMessage, setInputMessage] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks'>('chat');
  const [isListening, setIsListening] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const { 
    session, 
    messages, 
    rooms, 
    tasks,
    financeSummary,
    sendMessage, 
    createNewChat, 
    loadRoomMessages,
    updateTask,
    deleteTask,
    getTasksByStatus,
    isPending 
  } = useChatKit();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputMessage.trim()) return;
    const currentInput = inputMessage;
    setInputMessage('');
    await sendMessage(currentInput);
  };

  const handleQuickCommand = (command: string) => {
    setInputMessage(command);
    setTimeout(() => handleSend(), 100);
  };

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    await updateTask(taskId, {
      status: currentStatus === 'pending' ? 'completed' : 'pending'
    });
  };

  const handleVoiceInput = () => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in your browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      // Handle different types of speech recognition errors
      let errorMessage = 'Unknown speech recognition error occurred.';

      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech was detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'No microphone was found or access was denied.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone access was blocked or not allowed.';
          break;
        case 'network':
          errorMessage = 'Network error occurred during speech recognition.';
          break;
        case 'aborted':
          errorMessage = 'Speech recognition was aborted.';
          break;
        case 'other':
          errorMessage = 'An unexpected error occurred.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error || 'Unknown error'}`;
      }

      console.warn('Speech recognition error:', errorMessage);
      console.debug('Speech recognition error details:', event);

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Auth Protection
  if (isPending) {
    return (
      <div className="w-full sm:w-80 md:w-96 bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] h-screen fixed right-0 top-0 z-[60] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-400">Loading Assistant...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <motion.div
        initial={{ x: 400 }}
        animate={{ x: 0 }}
        className="w-full sm:w-80 md:w-96 bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] h-screen fixed right-0 top-0 z-[60] flex items-center justify-center p-8"
      >
        <div className="text-center bg-gray-900/50 backdrop-blur-xl rounded-3xl border border-amber-500/20 p-8">
          <Sparkles className="w-16 h-16 mx-auto mb-4 text-amber-400" />
          <p className="text-amber-400 mb-6 text-lg font-bold">Please log in to use AI Chat</p>
          <Button 
            onClick={() => window.location.href = '/login'} 
            className="bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold hover:from-amber-600 hover:to-orange-700"
          >
            Login Now
          </Button>
        </div>
      </motion.div>
    );
  }

  const pendingTasks = getTasksByStatus('pending');
  const completedTasks = getTasksByStatus('completed');

  return (
    <motion.aside
      initial={{ x: 400 }}
      animate={{ x: 0 }}
      exit={{ x: 400 }}
      className="w-full sm:w-80 md:w-96 bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] border-l border-amber-500/10 flex flex-col h-screen fixed right-0 top-0 z-[60] shadow-2xl"
    >
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-amber-500/10 bg-black/20 backdrop-blur-xl">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/50">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">AI CHATBOT</h3>
              <p className="text-[10px] text-amber-500/60 uppercase font-black">Finance Intelligence</p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowHistory(!showHistory)} 
              className={`text-amber-500 hover:bg-amber-500/10 ${showHistory ? 'bg-amber-500/20' : ''}`}
            >
              <Clock className="w-4 h-4" />
            </Button>
            {onClose && (
              <Button variant="ghost" size="icon" onClick={onClose} className="text-amber-500 hover:bg-amber-500/10">
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 px-3 rounded-lg text-[10px] font-bold transition-all ${
              activeTab === 'chat' 
                ? 'bg-amber-500 text-black shadow-lg' 
                : 'text-amber-400/60 hover:text-amber-400'
            }`}
          >
            💬 Chat
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 py-2 px-3 rounded-lg text-[10px] font-bold transition-all ${
              activeTab === 'tasks' 
                ? 'bg-amber-500 text-black shadow-lg' 
                : 'text-amber-400/60 hover:text-amber-400'
            }`}
          >
            📋 Tasks
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {showHistory ? (
          /* History View */
          <ScrollArea className="flex-1 p-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-black text-amber-400/60 uppercase tracking-wider">
                📚 Chat History (30 Days)
              </h4>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={createNewChat} 
                className="text-amber-400 hover:bg-amber-500/10"
              >
                <Plus className="w-3 h-3 mr-1" /> New
              </Button>
            </div>

            {/* Feature Status */}
            <div className="mb-4 p-3 bg-white/5 rounded-xl border border-amber-500/10">
              <p className="text-[10px] text-amber-400/80 font-bold mb-2">✨ FEATURES</p>
              <div className="space-y-1 text-[9px] text-amber-300/60">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Multiple conversations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>30 days history</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>New chat creation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Thread-based chats</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Context resume</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Scalable UX</span>
                </div>
              </div>
            </div>

            {/* Rooms List */}
            <div className="space-y-2">
              {rooms.length === 0 ? (
                <div className="text-center py-8 opacity-50">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-amber-400" />
                  <p className="text-xs text-amber-400">No chat history yet</p>
                </div>
              ) : (
                rooms.map((room: any) => (
                  <div 
                    key={room.id} 
                    onClick={() => { loadRoomMessages(room.id); setShowHistory(false); }}
                    className="p-3 rounded-xl bg-white/5 border border-amber-500/10 cursor-pointer hover:bg-amber-500/10 hover:border-amber-500/30 transition-all group"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-xs font-bold text-amber-100 truncate flex-1">
                        {room.name || "New Chat"}
                      </p>
                      {room.isActive && (
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      )}
                    </div>
                    {room.lastMessage && (
                      <p className="text-[10px] text-gray-400 truncate mb-1">{room.lastMessage}</p>
                    )}
                    <p className="text-[9px] text-amber-500/50">
                      {new Date(room.timestamp).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        ) : activeTab === 'chat' ? (
          /* Chat View */
          <>
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-16 opacity-30">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-amber-400" />
                    <p className="text-xs italic text-amber-400">Ask me anything!</p>
                    <p className="text-[10px] text-gray-500 mt-2">&quot;Show my pending tasks&quot;</p>
                  </div>
                )}
                
                {messages.map((msg: any) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-lg ${
                      msg.role === 'user' 
                        ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-black font-semibold rounded-br-none' 
                        : 'bg-white/5 text-amber-100 border border-amber-500/10 rounded-bl-none backdrop-blur-xl'
                    }`}>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      <div className={`text-[9px] mt-2 ${msg.role === 'user' ? 'text-black/60' : 'text-amber-500/40'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-amber-400/10 bg-black/20 backdrop-blur-xl">
              {/* Quick Actions */}
              <div className="mb-3 flex flex-wrap gap-1.5">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleQuickCommand("show my pending tasks")} 
                  className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10 hover:text-amber-300"
                >
                  📋 Pending
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleQuickCommand("show my completed tasks")} 
                  className="text-[10px] border-green-400/20 text-green-400/80 hover:bg-green-500/10 hover:text-green-300"
                >
                  ✅ Completed
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleQuickCommand("finance summary")} 
                  className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10 hover:text-amber-300"
                >
                  💰 Summary
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleQuickCommand("show tasks by category")} 
                  className="text-[10px] border-amber-400/20 text-amber-400/80 hover:bg-amber-500/10 hover:text-amber-300"
                >
                  📂 Categories
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => createNewChat()} 
                  className="text-[10px] border-amber-400/40 text-amber-500 hover:bg-amber-500/20"
                >
                  ➕ New Chat
                </Button>
              </div>

              {/* Input with Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={() => handleQuickCommand("help")}
                  className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-400 rounded-xl h-11 w-11 p-0"
                  title="Get Help"
                >
                  <Lightbulb className="w-4 h-4" />
                </Button>
                
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask anything..."
                  className="bg-white/5 border-amber-400/20 rounded-xl focus:border-amber-400/50 flex-1 text-sm h-11"
                />
                
                <Button
                  onClick={handleVoiceInput}
                  className={`${isListening ? 'bg-red-500 animate-pulse' : 'bg-purple-500/20 hover:bg-purple-500/30'} border border-purple-400/30 text-purple-400 rounded-xl h-11 w-11 p-0`}
                  title="Voice Input"
                >
                  <Mic className="w-4 h-4" />
                </Button>
                
                <Button 
                  onClick={handleSend} 
                  disabled={!inputMessage.trim()}
                  className="bg-amber-400 hover:bg-amber-300 text-black rounded-xl h-11 w-11 disabled:opacity-50 p-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              
              <p className="text-[10px] text-amber-500/30 mt-2 text-center">
                {isListening ? '🎤 Listening...' : 'Powered by FinanceTodo AI'}
              </p>
            </div>
          </>
        ) : (
          /* Tasks View */
          <>
            <ScrollArea className="flex-1 p-4">
              {/* Finance Summary Card */}
              <div className="mb-4 p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20">
                <h4 className="text-xs font-black text-amber-400 mb-3 uppercase tracking-wider">💰 Finance Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <p className="text-amber-400/60">Income</p>
                    <p className="font-bold text-green-400">${financeSummary.totalIncome.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-amber-400/60">Expense</p>
                    <p className="font-bold text-red-400">${financeSummary.totalExpense.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-amber-400/60">Savings</p>
                    <p className="font-bold text-blue-400">${financeSummary.totalSavings.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-amber-400/60">Balance</p>
                    <p className="font-bold text-amber-400">${financeSummary.balance.toFixed(2)}</p>
                  </div>
                </div>
                {financeSummary.pendingBills > 0 && (
                  <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-[10px] text-red-400">
                      ⚠️ {financeSummary.pendingBills} pending bill{financeSummary.pendingBills > 1 ? 's' : ''}
                    </p>
                  </div>
                )}
              </div>

              {/* Pending Tasks */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-black text-amber-400/80 uppercase tracking-wider">
                    ⏳ Pending ({pendingTasks.length})
                  </h4>
                </div>
                
                {pendingTasks.length === 0 ? (
                  <div className="text-center py-6 opacity-50">
                    <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500" />
                    <p className="text-xs text-amber-400">No pending tasks!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pendingTasks.map(task => {
                      const CategoryIcon = FINANCE_CATEGORIES[task.category as keyof typeof FINANCE_CATEGORIES]?.icon || Tag;
                      const categoryColor = FINANCE_CATEGORIES[task.category as keyof typeof FINANCE_CATEGORIES]?.color || 'text-gray-500';
                      
                      return (
                        <div 
                          key={task.id}
                          className="p-3 bg-white/5 rounded-xl border border-amber-500/10 hover:bg-white/10 transition-all group"
                        >
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => toggleTaskStatus(task.id, task.status)}
                              className="mt-0.5 text-amber-400 hover:text-green-400 transition-colors"
                            >
                              <Circle className="w-5 h-5" />
                            </button>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <p className="text-sm font-bold text-amber-100 truncate">{task.title}</p>
                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              
                              {task.description && (
                                <p className="text-[11px] text-gray-400 mb-2">{task.description}</p>
                              )}
                              
                              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                                <span className={`flex items-center gap-1 ${categoryColor}`}>
                                  <CategoryIcon className="w-3 h-3" />
                                  {task.category}
                                </span>
                                
                                {task.amount && (
                                  <span className="flex items-center gap-1 text-green-400">
                                    <DollarSign className="w-3 h-3" />
                                    {task.amount.toFixed(2)}
                                  </span>
                                )}
                                
                                {task.dueDate && (
                                  <span className="flex items-center gap-1 text-orange-400">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(task.dueDate).toLocaleDateString('en-US', { 
                                      month: 'short', 
                                      day: 'numeric' 
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Completed Tasks */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-black text-green-400/80 uppercase tracking-wider">
                    ✅ Completed ({completedTasks.length})
                  </h4>
                </div>
                
                {completedTasks.length === 0 ? (
                  <div className="text-center py-6 opacity-50">
                    <Circle className="w-10 h-10 mx-auto mb-2 text-gray-500" />
                    <p className="text-xs text-gray-400">No completed tasks yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {completedTasks.map(task => {
                      const CategoryIcon = FINANCE_CATEGORIES[task.category as keyof typeof FINANCE_CATEGORIES]?.icon || Tag;
                      
                      return (
                        <div 
                          key={task.id}
                          className="p-3 bg-white/5 rounded-xl border border-green-500/10 opacity-60 hover:opacity-100 transition-all group"
                        >
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => toggleTaskStatus(task.id, task.status)}
                              className="mt-0.5 text-green-400 hover:text-amber-400 transition-colors"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <p className="text-sm font-bold text-amber-100/70 line-through truncate">{task.title}</p>
                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              
                              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                <CategoryIcon className="w-3 h-3" />
                                <span>{task.category}</span>
                                {task.amount && <span>${task.amount.toFixed(2)}</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Tasks Footer */}
            <div className="p-4 border-t border-amber-400/10 bg-black/20">
              <Button 
                onClick={() => setActiveTab('chat')}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-black font-bold rounded-xl"
              >
                💬 Go to Chat to Add Tasks
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.aside>
  );
};

export default ChatKitWidget;