
'use client';

import React, { useState, useEffect, useRef } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  MessageCircle, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Edit, 
  Eye,
  DollarSign,
  TrendingUp,
  PiggyBank,
  CreditCard,
  ShoppingCart,
  Home,
  Briefcase,
  GraduationCap,
  Heart,
  Coffee,
  LogOut,
  Menu,
  X,
  Send,
  Sparkles,
  Save,
  HelpCircle,
  Calendar,
  History
} from 'lucide-react';

const FINANCE_CATEGORIES = {
  INCOME: { icon: TrendingUp, color: '#10b981', label: 'Income' },
  EXPENSE: { icon: ShoppingCart, color: '#ef4444', label: 'Expense' },
  SAVINGS: { icon: PiggyBank, color: '#3b82f6', label: 'Savings' },
  INVESTMENT: { icon: Briefcase, color: '#8b5cf6', label: 'Investment' },
  BILL: { icon: CreditCard, color: '#f59e0b', label: 'Bill' },
  DEBT: { icon: Home, color: '#ec4899', label: 'Debt' },
  EDUCATION: { icon: GraduationCap, color: '#06b6d4', label: 'Education' },
  HEALTH: { icon: Heart, color: '#f43f5e', label: 'Health' },
  ENTERTAINMENT: { icon: Coffee, color: '#a855f7', label: 'Entertainment' },
};

interface Task {
  id: number;
  title: string;
  description: string;
  category: keyof typeof FINANCE_CATEGORIES;
  amount?: number;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', amount: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    title: '',
    description: '',
    category: 'EXPENSE' as keyof typeof FINANCE_CATEGORIES,
    amount: '',
  });
  const [dashboardTasks, setDashboardTasks] = useState<Task[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    setTasks([]);
    setDashboardTasks([]);
  }, []);

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  };

  const handleToggleComplete = (taskId: number) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed, updated_at: new Date().toISOString() } : task
    ));
    setDashboardTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed, updated_at: new Date().toISOString() } : task
    ));
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      addAssistantMessage(`Task "${task.title}" updated successfully! ✅`);
    }
  };

  const handleDeleteTask = (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setDashboardTasks(prev => prev.filter(t => t.id !== taskId));
    if (task) {
      addAssistantMessage(`Task "${task.title}" deleted! 🗑️`);
    }
  };

  const handleStartEdit = (task: Task) => {
    setEditingTask(task.id);
    setEditForm({
      title: task.title,
      description: task.description,
      amount: task.amount?.toString() || '',
    });
  };

  const handleSaveEdit = (taskId: number) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId 
        ? { ...task, title: editForm.title, description: editForm.description, amount: parseFloat(editForm.amount), updated_at: new Date().toISOString() } 
        : task
    ));
    setDashboardTasks(prev => prev.map(task =>
      task.id === taskId 
        ? { ...task, title: editForm.title, description: editForm.description, amount: parseFloat(editForm.amount), updated_at: new Date().toISOString() } 
        : task
    ));
    setEditingTask(null);
    addAssistantMessage("Task updated successfully! ✏️");
  };

  const handleHelpButton = () => {
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => !t.completed).length;
    let helpMessage = "🆘 **Quick Help Guide** 🆘\n\n";
    if (totalTasks === 0) {
      helpMessage += "📝 **Getting Started:**\n• 'Add task for electricity bill'\n• 'Add task for picnic'\n\n";
    } else if (pendingTasks > 0) {
      helpMessage += `⏳ **You have ${pendingTasks} pending tasks**\n\n`;
    }
    helpMessage += "🤖 **How to Use Commands:**\n\n";
    helpMessage += "📌 **Add Tasks:**\n• 'Add task for picnic'\n• 'Add 5000 Dubai hotel' (with amount)\n\n";
    helpMessage += "✅ **Complete Tasks:**\n• 'Complete picnic'\n• 'Complete flower'\n\n";
    helpMessage += "🗑️ **Delete Tasks:**\n• 'Cancel picnic'\n• 'Delete flower'\n\n";
    helpMessage += "⏳ **Mark as Pending:**\n• 'Mark picnic as pending'\n• 'Pending flower'\n\n";
    helpMessage += "📋 **View Tasks:**\n• 'Show my tasks'\n• 'Pending tasks'\n• 'Completed tasks'\n• 'Last 30 days history'\n";
    addAssistantMessage(helpMessage);
  };

  const getLast30DaysTasks = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return tasks.filter(task => new Date(task.created_at) >= thirtyDaysAgo);
  };

  const findTaskByName = (taskName: string, currentTasks: Task[]) => {
    const lowerTaskName = taskName.toLowerCase().trim();
    
    // First try exact match
    let found = currentTasks.find(t => t.title.toLowerCase() === lowerTaskName);
    if (found) return found;
    
    // Then try partial match with any word
    found = currentTasks.find(t => {
      const taskTitle = t.title.toLowerCase();
      const words = lowerTaskName.split(' ');
      return words.some(word => word.length > 2 && taskTitle.includes(word));
    });
    if (found) return found;
    
    // Finally try if task title contains the search term
    return currentTasks.find(t => t.title.toLowerCase().includes(lowerTaskName));
  };

  const detectCategory = (text: string): keyof typeof FINANCE_CATEGORIES => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('salary') || lowerText.includes('income') || lowerText.includes('earning')) return 'INCOME';
    if (lowerText.includes('save') || lowerText.includes('saving')) return 'SAVINGS';
    if (lowerText.includes('invest') || lowerText.includes('stock') || lowerText.includes('mutual')) return 'INVESTMENT';
    if (lowerText.includes('bill') || lowerText.includes('electricity') || lowerText.includes('water') || lowerText.includes('gas')) return 'BILL';
    if (lowerText.includes('loan') || lowerText.includes('debt') || lowerText.includes('emi')) return 'DEBT';
    if (lowerText.includes('school') || lowerText.includes('education') || lowerText.includes('course') || lowerText.includes('study')) return 'EDUCATION';
    if (lowerText.includes('health') || lowerText.includes('medical') || lowerText.includes('doctor') || lowerText.includes('hospital')) return 'HEALTH';
    if (lowerText.includes('entertainment') || lowerText.includes('movie') || lowerText.includes('game') || lowerText.includes('fun') || lowerText.includes('picnic') || lowerText.includes('party')) return 'ENTERTAINMENT';
    return 'EXPENSE';
  };

  const extractAmountAndTask = (query: string): { amount: number | undefined, taskName: string } => {
    // Match patterns like "add 5000 Dubai hotel" or "amount 443232 Dubai hotel"
    const amountMatch = query.match(/(\d+(?:,\d{3})*(?:\.\d{2})?)\s+(.+)/);
    
    if (amountMatch) {
      const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
      let taskName = amountMatch[2].trim();
      
      // Remove common keywords
      taskName = taskName.replace(/\b(add|task|for|amount|the|a|an)\b/gi, '').trim();
      
      return { amount, taskName };
    }
    
    return { amount: undefined, taskName: query };
  };

  const extractTaskName = (query: string, keywords: string[]): string => {
    let extracted = query;
    
    // Remove common keywords
    keywords.forEach(keyword => {
      extracted = extracted.replace(new RegExp(`\\b${keyword}\\b`, 'gi'), '');
    });
    
    // Remove extra words
    extracted = extracted.replace(/\b(task|the|a|an|for|to|my)\b/gi, '');
    
    // Clean up
    extracted = extracted.trim();
    
    return extracted;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userQuery = inputMessage.toLowerCase().trim();
    const currentTasks = tasksRef.current;
    const userMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    setTimeout(() => {
      let aiResponse = "";
      let tasksToDisplay: Task[] = [];

      // ADD TASK WITH AMOUNT LOGIC (e.g., "add 5000 Dubai hotel" or "amount 443232 Dubai hotel")
      if ((userQuery.includes("add") || userQuery.includes("amount")) && /\d+/.test(userQuery)) {
        const queryWithoutKeywords = userQuery.replace(/\b(add|amount|task|for)\b/gi, '').trim();
        const { amount, taskName } = extractAmountAndTask(queryWithoutKeywords);
        
        if (taskName && taskName.length > 0) {
          const category = detectCategory(taskName);
          const newTask: Task = {
            id: Date.now(),
            title: taskName.charAt(0).toUpperCase() + taskName.slice(1),
            description: `Task created via chatbot`,
            category: category,
            amount: amount,
            completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setTasks(prev => [...prev, newTask]);
          
          if (amount) {
            aiResponse = `✅ Task "${newTask.title}" with amount $${amount.toLocaleString()} has been successfully added to your ${FINANCE_CATEGORIES[category].label} category! 🎉`;
          } else {
            aiResponse = `✅ Task "${newTask.title}" has been successfully added to your ${FINANCE_CATEGORIES[category].label} category! 🎉`;
          }
        } else {
          aiResponse = "Please specify the task name.\n\nExample:\n• 'Add 5000 Dubai hotel'\n• 'Add task for picnic'";
        }
      }
      // ADD TASK WITHOUT AMOUNT LOGIC
      else if (userQuery.includes("add") && userQuery.includes("task")) {
        const taskName = extractTaskName(userQuery, ["add", "create", "new", "task", "for"]);
        
        if (taskName && taskName.length > 0) {
          const category = detectCategory(taskName);
          const newTask: Task = {
            id: Date.now(),
            title: taskName.charAt(0).toUpperCase() + taskName.slice(1),
            description: `Task created via chatbot`,
            category: category,
            completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setTasks(prev => [...prev, newTask]);
          aiResponse = `✅ Task "${newTask.title}" has been successfully added to your ${FINANCE_CATEGORIES[category].label} category! 🎉`;
        } else {
          aiResponse = "Please specify the task name.\n\nExample:\n• 'Add task for picnic'\n• 'Add 5000 Dubai hotel'";
        }
      }
      // COMPLETE TASK LOGIC
      else if ((userQuery.includes("complete") || userQuery.includes("finish") || userQuery.includes("done")) && !userQuery.includes("show")) {
        const taskName = extractTaskName(userQuery, ["complete", "finish", "done", "mark", "as"]);
        
        if (taskName && taskName.length > 0) {
          const foundTask = findTaskByName(taskName, currentTasks);
          if (foundTask) {
            setTasks(prev => prev.map(task => 
              task.id === foundTask.id ? { ...task, completed: true, updated_at: new Date().toISOString() } : task
            ));
            aiResponse = `✅ Great! Task "${foundTask.title}" has been marked as completed! 🎊`;
          } else {
            aiResponse = `❌ Sorry, I couldn't find any task matching "${taskName}".\n\nYour current tasks:\n${currentTasks.map(t => `• ${t.title}`).join('\n') || '(No tasks yet)'}`;
          }
        } else {
          aiResponse = "Please specify which task to complete.\n\nExample:\n• 'Complete picnic'\n• 'Complete flower'";
        }
      }
      // DELETE/CANCEL TASK LOGIC
      else if (userQuery.includes("cancel") || userQuery.includes("delete") || userQuery.includes("remove")) {
        const taskName = extractTaskName(userQuery, ["cancel", "delete", "remove"]);
        
        if (taskName && taskName.length > 0) {
          const foundTask = findTaskByName(taskName, currentTasks);
          if (foundTask) {
            setTasks(prev => prev.filter(t => t.id !== foundTask.id));
            aiResponse = `🗑️ Task "${foundTask.title}" has been successfully deleted!`;
          } else {
            aiResponse = `❌ Sorry, I couldn't find any task matching "${taskName}".\n\nYour current tasks:\n${currentTasks.map(t => `• ${t.title}`).join('\n') || '(No tasks yet)'}`;
          }
        } else {
          aiResponse = "Please specify which task to delete.\n\nExample:\n• 'Cancel picnic'\n• 'Delete flower'";
        }
      }
      // MARK AS PENDING LOGIC
      else if (userQuery.includes("pending") && (userQuery.includes("mark") || userQuery.includes("set") || !userQuery.includes("show"))) {
        const taskName = extractTaskName(userQuery, ["mark", "set", "pending", "as", "to"]);
        
        if (taskName && taskName.length > 0) {
          const foundTask = findTaskByName(taskName, currentTasks);
          if (foundTask) {
            setTasks(prev => prev.map(task => 
              task.id === foundTask.id ? { ...task, completed: false, updated_at: new Date().toISOString() } : task
            ));
            aiResponse = `⏳ Task "${foundTask.title}" has been marked as pending!`;
          } else {
            aiResponse = `❌ Sorry, I couldn't find any task matching "${taskName}".\n\nYour current tasks:\n${currentTasks.map(t => `• ${t.title}`).join('\n') || '(No tasks yet)'}`;
          }
        } else {
          aiResponse = "Please specify which task to mark as pending.\n\nExample:\n• 'Mark picnic as pending'\n• 'Pending flower'";
        }
      }
      // LAST 30 DAYS HISTORY
      else if (userQuery.includes("last 30 days") || userQuery.includes("history") || userQuery.includes("recent tasks")) {
        const last30DaysTasks = getLast30DaysTasks();
        tasksToDisplay = last30DaysTasks;
        if (last30DaysTasks.length === 0) {
          aiResponse = "📅 **Last 30 Days History:**\n\nKoi bhi tasks nahi hain pichle 30 dinon mein.";
        } else {
          const list = last30DaysTasks.map((t, i) => `${i+1}. ${t.title} - ${t.completed ? '✅' : '⏳'} (${FINANCE_CATEGORIES[t.category].label})${t.amount ? ` - $${t.amount.toLocaleString()}` : ''}`).join('\n');
          aiResponse = `📅 **Last 30 Days History (${last30DaysTasks.length} tasks):**\n\n${list}`;
        }
      } 
      // SHOW COMPLETED TASKS
      else if (userQuery.includes("show completed") || userQuery.includes("completed tasks") || (userQuery.includes("finish") && userQuery.includes("tasks")) || (userQuery.includes("done") && userQuery.includes("tasks"))) {
        const completedList = currentTasks.filter(t => t.completed);
        tasksToDisplay = completedList;
        if (completedList.length === 0) {
          aiResponse = "Aapka abhi tak koi bhi task complete nahi hua hai. ⏳";
        } else {
          const list = completedList.map((t, i) => `${i+1}. ${t.title}${t.amount ? ` - $${t.amount.toLocaleString()}` : ''}`).join('\n');
          aiResponse = `✅ **Aapke Completed Tasks:**\n\n${list}\n\nShabash! Aapne ${completedList.length} kaam mukammal kar liye hain.`;
        }
      } 
      // SHOW ALL TASKS
      else if (userQuery.includes("show my tasks") || userQuery.includes("all tasks") || userQuery.includes("my tasks")) {
        tasksToDisplay = currentTasks;
        if (currentTasks.length === 0) {
          aiResponse = "Aapki list mein abhi koi tasks nahi hain.";
        } else {
          const taskList = currentTasks.map((t, i) => `${i+1}. ${t.title} - ${t.completed ? '✅' : '⏳'}${t.amount ? ` - $${t.amount.toLocaleString()}` : ''}`).join('\n');
          aiResponse = `📋 **Aapke Sabhi Tasks:**\n${taskList}`;
        }
      } 
      // SHOW PENDING TASKS
      else if (userQuery.includes("pending tasks") || userQuery.includes("incomplete tasks") || (userQuery.includes("show") && userQuery.includes("pending"))) {
        const pendingList = currentTasks.filter(t => !t.completed);
        tasksToDisplay = pendingList;
        if (pendingList.length === 0) {
          aiResponse = "🎉 Aapka koi bhi task pending nahi hai.";
        } else {
          const list = pendingList.map((t, i) => `${i+1}. ${t.title}${t.amount ? ` - $${t.amount.toLocaleString()}` : ''}`).join('\n');
          aiResponse = `⏳ **Pending Tasks:**\n${list}`;
        }
      } 
      // DASHBOARD STATUS
      else if (userQuery.includes("dashboard status") || userQuery.includes("stats")) {
        aiResponse = `📊 **Overview:** Total: ${currentTasks.length}, Completed: ${currentTasks.filter(t=>t.completed).length}`;
      } 
      // ALL CATEGORIES
      else if (userQuery.includes("all categories") || userQuery.includes("categories")) {
        const categoryCounts: Record<string, number> = {};
        currentTasks.forEach(task => {
          categoryCounts[task.category] = (categoryCounts[task.category] || 0) + 1;
        });
        const categoryList = Object.entries(categoryCounts)
          .map(([cat, count]) => `• ${FINANCE_CATEGORIES[cat as keyof typeof FINANCE_CATEGORIES].label}: ${count} tasks`)
          .join('\n');
        aiResponse = categoryList ? `📂 **Categories Breakdown:**\n\n${categoryList}` : "Abhi koi tasks nahi hain categories mein.";
      } 
      // FINANCE SUMMARY
      else if (userQuery.includes("finance summary") || userQuery.includes("financial summary")) {
        const income = currentTasks.filter(t => t.category === 'INCOME' && t.amount).reduce((sum, t) => sum + (t.amount || 0), 0);
        const expense = currentTasks.filter(t => t.category === 'EXPENSE' && t.amount).reduce((sum, t) => sum + (t.amount || 0), 0);
        const savings = currentTasks.filter(t => t.category === 'SAVINGS' && t.amount).reduce((sum, t) => sum + (t.amount || 0), 0);
        const bills = currentTasks.filter(t => t.category === 'BILL' && t.amount).reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalExpenditure = expense + bills;
        
        aiResponse = `💰 **Finance Summary:**\n\n• Income: $${income.toLocaleString()}\n• Expenses: $${expense.toLocaleString()}\n• Bills: $${bills.toLocaleString()}\n• Savings: $${savings.toLocaleString()}\n• Total Expenditure: $${totalExpenditure.toLocaleString()}\n• Net Balance: $${(income - totalExpenditure).toLocaleString()}`;
      }
      // DEFAULT RESPONSE
      else {
        aiResponse = "I understand you want to manage your tasks! Here are some examples:\n\n📌 **Add:** 'Add task for picnic' or 'Add 5000 Dubai hotel'\n✅ **Complete:** 'Complete picnic'\n🗑️ **Delete:** 'Cancel flower'\n⏳ **Pending:** 'Mark picnic as pending'\n📋 **View:** 'Show my tasks'\n💰 **Finance:** 'Finance summary'\n❓ **Help:** Type 'help'";
      }
      
      addAssistantMessage(aiResponse);
      setDashboardTasks(tasksToDisplay);
      setLoading(false);
    }, 800);
  };

  const handleAddTask = () => {
    const newTask: Task = {
      id: Date.now(),
      ...addForm,
      amount: addForm.amount ? parseFloat(addForm.amount) : undefined,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTasks(prev => [...prev, newTask]);
    setShowAddModal(false);
    setAddForm({ title: '', description: '', category: 'EXPENSE', amount: '' });
    addAssistantMessage(`New task "${newTask.title}" added successfully! 🎉`);
  };

  const addAssistantMessage = (content: string) => {
    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content, timestamp: new Date().toISOString() }]);
  };

  const handleQuickCommand = (command: string) => {
    setInputMessage(command);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filter === 'all' || (filter === 'pending' && !task.completed) || (filter === 'completed' && task.completed);
    const categoryMatch = selectedCategory === 'all' || task.category === selectedCategory;
    return statusMatch && categoryMatch;
  });

  const displayTasks = dashboardTasks.length > 0 ? dashboardTasks : filteredTasks;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/80 border-b border-amber-400/10 backdrop-blur-xl px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-amber-50" />
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-amber-400 italic tracking-tighter">FinanceTodoBot</h1>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button size="sm" onClick={() => setShowAddModal(true)} className="bg-amber-400 hover:bg-amber-300 font-bold rounded-xl text-xs sm:text-sm text-black">
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" /> Add Task
            </Button>
            <Button size="sm" onClick={() => setShowChat(!showChat)} className="bg-amber-400 hover:bg-amber-300 text-black font-bold rounded-xl transition-all text-xs sm:text-sm">
              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" /> {showChat ? 'Close Chat' : 'AI ChatBot'}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto flex-col lg:flex-row">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} className="w-full lg:w-64 bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] border-r border-amber-400/10 p-4 sm:p-6 min-h-screen">
              <nav className="space-y-6">
                <div className="space-y-2">
                  <div className="bg-gradient-to-r from-amber-400/10 to-transparent p-3 rounded-lg border border-amber-400/20">
                    <div className="text-xs text-amber-200/60">Total Tasks</div>
                    <div className="text-xl sm:text-2xl font-bold text-white">{stats.total}</div>
                  </div>
                  <div className="bg-gradient-to-r from-blue-400/10 to-transparent p-3 rounded-lg border border-blue-400/20">
                    <div className="text-xs text-blue-200/60">Pending</div>
                    <div className="text-xl sm:text-2xl font-bold text-white">{stats.pending}</div>
                  </div>
                  <div className="bg-gradient-to-r from-green-400/10 to-transparent p-3 rounded-lg border border-green-400/20">
                    <div className="text-xs text-green-200/60">Completed</div>
                    <div className="text-xl sm:text-2xl font-bold text-white">{stats.completed}</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-black text-amber-400/60 uppercase tracking-widest mb-3">Categories</h3>
                  <div className="space-y-1 overflow-y-auto max-h-[400px]">
                    <button onClick={() => setSelectedCategory('all')} className={`w-full text-left px-3 py-2 rounded-lg transition-all text-sm font-bold ${selectedCategory === 'all' ? 'bg-amber-500/20 text-amber-500' : 'text-white/40'}`}>All Categories</button>
                    {Object.entries(FINANCE_CATEGORIES).map(([key, { icon: Icon, label }]) => (
                      <button key={key} onClick={() => setSelectedCategory(key)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-bold ${selectedCategory === key ? 'bg-amber-500/10 text-amber-500' : 'text-white/40 hover:text-white'}`}>
                        <Icon className="w-4 h-4" /> {label}
                      </button>
                    ))}
                  </div>
                </div>
              </nav>
            </motion.aside>
          )}
        </AnimatePresence>

        <main className="flex-1 p-4 sm:p-6 md:p-8 w-full">
          <div className="flex flex-wrap gap-2 mb-4 sm:mb-8 items-center">
            {(['all', 'pending', 'completed'] as const).map(status => (
              <Button key={status} onClick={() => { setFilter(status); setDashboardTasks([]); }} className={`rounded-xl font-bold text-xs sm:text-sm ${filter === status ? 'bg-amber-500 text-black' : 'bg-transparent border border-amber-500/20 text-amber-500 hover:bg-amber-500/5'}`}>
                {status.toUpperCase()}
              </Button>
            ))}
            {dashboardTasks.length > 0 && (
              <Button onClick={() => setDashboardTasks([])} className="bg-amber-400/20 border border-amber-400/30 text-amber-400 rounded-xl font-bold text-xs sm:text-sm hover:bg-amber-500/30">
                <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> Clear Filter
              </Button>
            )}
          </div>

          {dashboardTasks.length > 0 && (
            <div className="mb-4 p-3 sm:p-4 bg-amber-400/10 border border-amber-400/20 rounded-xl">
              <p className="text-xs sm:text-sm text-amber-400 font-bold flex items-center gap-2">
                <History className="w-4 h-4" />
                Showing {dashboardTasks.length} tasks from chatbot results
              </p>
            </div>
          )}

          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center">
              <Sparkles className="w-16 h-16 mb-4 text-amber-400" />
              <p className="text-xl font-bold">No tasks yet. Use the AI chatbot or "Add Task" to start.</p>
            </div>
          ) : displayTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center">
              <Sparkles className="w-16 h-16 mb-4 text-amber-400" />
              <p className="text-xl font-bold">No tasks match the current filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <AnimatePresence>
                {displayTasks.map(task => {
                  const category = FINANCE_CATEGORIES[task.category];
                  const isEditing = editingTask === task.id;
                   return (
                  <motion.div key={task.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Card className="bg-gradient-to-br from-amber-400/[0.05] to-transparent border-amber-400/10 p-4 sm:p-5 rounded-[2rem] flex flex-col h-full group hover:border-amber-400/30 transition-all shadow-2xl overflow-hidden">
                      <div className="flex justify-between items-start mb-3 sm:mb-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 shrink-0">
                            <category.icon className="w-4 h-4" />
                          </div>
                          <span className="text-[8px] sm:text-[10px] font-black uppercase text-amber-400/40 tracking-widest truncate">{category.label}</span>
                        </div>
                        <button onClick={() => handleToggleComplete(task.id)} className="text-amber-400/40 hover:text-amber-400 transition-colors">
                          {task.completed ? <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" /> : <Circle className="w-5 h-5 sm:w-6 sm:h-6" />}
                        </button>
                      </div>

                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <div className="space-y-2 mb-4">
                            <Input value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} className="bg-black/40 border-amber-500/20 text-white text-sm" />
                            <Input value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} className="bg-black/40 border-amber-500/20 text-white text-xs" />
                            <Input type="number" value={editForm.amount} onChange={e => setEditForm({...editForm, amount: e.target.value})} className="bg-black/40 border-amber-500/20 text-white text-sm" />
                          </div>
                        ) : (
                          <>
                            <h3 className="text-lg sm:text-xl font-bold text-white mb-1 truncate">{task.title}</h3>
                            <p className="text-xs sm:text-sm text-white/30 line-clamp-1 mb-4">{task.description}</p>
                            {task.amount && (
                              <div className="bg-black/60 border border-white/5 rounded-2xl p-3 sm:p-4 mb-4 sm:mb-5 overflow-hidden">
                                <p className="text-[8px] sm:text-[10px] font-bold text-amber-400/40 uppercase mb-1">Amount</p>
                                <div className="text-lg sm:text-xl font-black text-amber-400 truncate" title={`$${task.amount.toLocaleString()}`}>
                                  ${task.amount.toLocaleString()}
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {isEditing ? (
                          <>
                            <Button size="sm" onClick={() => handleSaveEdit(task.id)} className="flex-1 bg-amber-400/20 font-bold rounded-xl text-xs sm:text-sm"><Save className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> Save</Button>
                            <Button size="sm" variant="outline" onClick={() => setEditingTask(null)} className="border-amber-400/20 text-amber-400 rounded-xl text-xs sm:text-sm">Cancel</Button>
                          </>
                        ) : (
                          <>
                            <Button variant="outline" size="sm" className="flex-1 border-amber-400/20 text-amber-400 rounded-xl font-bold text-xs sm:text-sm" onClick={() => alert(`Title: ${task.title}\nDescription: ${task.description}\nAmount: ${task.amount}`)}>
                              <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" /> View
                            </Button>
                            <Button variant="outline" size="sm" className="border-amber-400/20 text-amber-400 rounded-xl text-xs sm:text-sm" onClick={() => handleStartEdit(task)}>
                              <Edit className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </Button>
                            <Button variant="outline" size="sm" className="border-red-500/20 text-red-500 rounded-xl text-xs sm:text-sm" onClick={() => handleDeleteTask(task.id)}>
                              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </Button>
                            </>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </main>

        <AnimatePresence>
          {showChat && (
            <motion.aside initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} className="w-full sm:w-80 md:w-96 bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] border-l border-amber-500/10 flex flex-col h-screen fixed right-0 top-0 z-[60]">
              <div className="p-4 sm:p-6 border-b border-amber-500/10 flex justify-between items-center bg-black/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg"><Sparkles className="w-5 h-5 text-white" /></div>
                  <div>
                    <h3 className="font-bold text-white text-sm sm:text-base">AI CHATBOT</h3>
                    <p className="text-[8px] sm:text-[10px] text-amber-500/60 uppercase font-black">FinanceTodo Intelligence</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setShowChat(false)} className="text-amber-500 hover:bg-amber-500/10"><X className="w-4 h-4 sm:w-5 sm:h-5" /></Button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-16 sm:py-20 opacity-30 italic text-sm text-amber-200">"Try: 'Add 5000 Dubai hotel' or 'Finance summary'"</div>
                )}
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] sm:max-w-[85%] p-3 sm:p-4 rounded-[1.5rem] text-xs sm:text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-amber-600 text-black font-bold' : 'bg-white/5 text-amber-100 border border-amber-500/10'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 sm:p-6 border-t border-amber-400/10 bg-black/20">
                <div className="mb-3 sm:mb-4 flex flex-wrap gap-1 sm:gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("show my tasks")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">📋 Tasks</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("pending tasks")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">⏳ Pending</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("show completed tasks")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">✅ Completed</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("finance summary")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">💰 Finance</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("dashboard status")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">📊 Status</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("all categories")} className="text-[10px] sm:text-xs border-amber-400/40 text-amber-500/70 hover:text-amber-300 hover:bg-amber-300/5">📂 Categories</Button>
                  <Button size="sm" variant="outline" onClick={() => handleQuickCommand("last 30 days history")} className="text-[10px] sm:text-xs border-amber-400/10 text-amber-400/70 hover:text-amber-300 hover:bg-amber-500/5">📅 History</Button>
                </div>

                <div className="flex gap-1 sm:gap-2">
                  <Input value={inputMessage} onChange={e => setInputMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} placeholder="Ask anything..." className="bg-white/5 border-amber-400/20 rounded-xl focus:border-amber-400/50 flex-1 text-sm h-11" />
                  <Button onClick={handleHelpButton} variant="outline" className="border-amber-400/20 text-amber-400 hover:bg-amber-500/10 rounded-xl h-11 shadow-lg shadow-amber-400/20"><HelpCircle className="w-4 h-4" /></Button>
                  <Button onClick={handleSendMessage} className="bg-amber-400 hover:bg-amber-300 text-black rounded-xl h-11 shadow-lg shadow-amber-400/20"><Send className="w-3 h-3 sm:w-4 sm:h-4" /></Button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      
         <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4" onClick={() => setShowAddModal(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-[#0a0a0a] border border-amber-400/20 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 max-w-xs sm:max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl sm:text-2xl font-black text-amber-400 mb-4 sm:mb-6 italic">Initialize New Task</h2>
              <div className="space-y-3 sm:space-y-4">
                <Input value={addForm.title} onChange={e => setAddForm({ ...addForm, title: e.target.value })} placeholder="Task Title" className="bg-white/5 border-amber-400/10 h-10 sm:h-12 rounded-xl text-sm" />
                <Input value={addForm.description} onChange={e => setAddForm({ ...addForm, description: e.target.value })} placeholder="Description" className="bg-white/5 border-amber-400/10 h-10 sm:h-12 rounded-xl text-sm" />
                <select value={addForm.category} onChange={e => setAddForm({ ...addForm, category: e.target.value as any })} className="w-full bg-white/5 border border-amber-400/10 text-white rounded-xl h-10 sm:h-12 px-3 sm:px-4 focus:ring-1 focus:ring-amber-500 text-sm">
                  {Object.entries(FINANCE_CATEGORIES).map(([key, { label }]) => (
                    <option key={key} value={key} className="bg-[#0a0a0a]">{label}</option>
                  ))}
                </select>
                <Input type="number" value={addForm.amount} onChange={e => setAddForm({ ...addForm, amount: e.target.value })} placeholder="Amount (Optional)" className="bg-white/5 border-amber-400/10 h-10 sm:h-12 rounded-xl text-sm" />
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4">
                  <Button onClick={handleAddTask} className="flex-1 bg-amber-400 hover:bg-amber-300 text-black font-black h-10 sm:h-12 rounded-xl text-sm">CREATE TASK</Button>
                  <Button onClick={() => setShowAddModal(false)} variant="outline" className="border-amber-400/20 text-amber-400 h-10 sm:h-12 rounded-xl text-sm">CANCEL</Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
