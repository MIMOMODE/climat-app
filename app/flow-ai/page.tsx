'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Plus, Play, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Message { role: 'user' | 'ai'; text: string; }
interface Task { id: number; title: string; status: 'pending' | 'in-progress' | 'completed'; priority: string; }

export default function FlowAI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [newTask, setNewTask] = useState('');
  const [focusActive, setFocusActive] = useState(false);
  const [focusTime, setFocusTime] = useState(25);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessages(getFromStorage('flowai_messages', [{ role: 'ai', text: 'Hi! I\'m Flow AI, your workplace assistant. How can I help you today?' }]));
    setTasks(getFromStorage('flowai_tasks', []));
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!inputValue.trim()) return;

    const userMsg = { role: 'user' as const, text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    const response = await generateAIResponse({ type: 'flow_general', input: inputValue });
    const aiMsg = { role: 'ai' as const, text: response };
    
    setMessages(prev => [...prev, aiMsg]);
    saveToStorage('flowai_messages', [...messages, userMsg, aiMsg]);
    setLoading(false);
  }, [inputValue, messages]);

  const handleAddTask = useCallback(() => {
    if (!newTask.trim()) {
      showToast('Please enter a task', 'warning');
      return;
    }

    const task: Task = {
      id: Date.now(),
      title: newTask,
      status: 'pending',
      priority: 'medium'
    };

    setTasks(prev => [...prev, task]);
    setNewTask('');
    saveToStorage('flowai_tasks', [...tasks, task]);
    showToast('Task added successfully!', 'success');
  }, [newTask, tasks]);

  const updateTaskStatus = (id: number, status: Task['status']) => {
    const updated = tasks.map(t => t.id === id ? {...t, status} : t);
    setTasks(updated);
    saveToStorage('flowai_tasks', updated);
    showToast('Task updated!', 'success');
  };

  const startFocusMode = async () => {
    setFocusActive(true);
    showToast(`Focus mode started for ${focusTime} minutes!`, 'success');
    
    setTimeout(() => {
      setFocusActive(false);
      showToast('Focus session complete! Great work!', 'success');
    }, focusTime * 60 * 1000);
  };

  const productivityData = [
    { day: 'Mon', focus: 7.5, breaks: 2.5 },
    { day: 'Tue', focus: 8.2 + (tasks.filter(t => t.status === 'completed').length * 0.5), breaks: 1.8 },
    { day: 'Wed', focus: 6.8, breaks: 3.2 },
    { day: 'Thu', focus: 8.5, breaks: 1.5 },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b border-blue-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-blue-700 dark:text-blue-400">Flow AI</h1>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Section */}
          <Card className="lg:col-span-2 bg-white/50 dark:bg-slate-800/50">
            <CardHeader><CardTitle className="flex items-center gap-2"><MessageCircle className="w-5 h-5" />Chat Assistant</CardTitle></CardHeader>
            <CardContent className="flex flex-col h-96">
              <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {loading && <div className="text-sm text-slate-500">Flow AI is thinking...</div>}
              </div>
              <div className="flex gap-2">
                <Input value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Ask me anything..." />
                <Button onClick={handleSendMessage} disabled={loading}><Send className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="space-y-4">
            <Card className="bg-white/50 dark:bg-slate-800/50">
              <CardHeader><CardTitle className="text-sm">Tasks Completed</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-blue-600">{tasks.filter(t => t.status === 'completed').length}</div></CardContent>
            </Card>
            <Card className="bg-white/50 dark:bg-slate-800/50">
              <CardHeader><CardTitle className="text-sm">Focus Sessions</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-cyan-600">{Math.floor(tasks.filter(t => t.status === 'completed').length / 2)}</div></CardContent>
            </Card>
          </div>
        </div>

        {/* Tasks */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mt-6">
          <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Add a new task..." />
              <Button onClick={handleAddTask}><Plus className="w-4 h-4" /></Button>
            </div>
            {tasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded">
                <div><p className="font-medium">{task.title}</p></div>
                <div className="flex gap-2">
                  <Button size="sm" variant={task.status === 'completed' ? 'default' : 'outline'} onClick={() => updateTaskStatus(task.id, 'completed')}>Done</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Focus Mode */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mt-6">
          <CardHeader><CardTitle>Focus Mode</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
                <input type="number" value={focusTime} onChange={(e) => setFocusTime(parseInt(e.target.value))} className="w-full border rounded px-3 py-2" />
              </div>
              <Button onClick={startFocusMode} disabled={focusActive} className="self-end"><Play className="w-4 h-4 mr-2" />Start</Button>
            </div>
            {focusActive && <p className="text-green-600 font-semibold">✓ Focus mode active!</p>}
          </CardContent>
        </Card>

        {/* Analytics */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mt-6">
          <CardHeader><CardTitle>Productivity Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productivityData}>
                <CartesianGrid />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="focus" stroke="#3b82f6" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
