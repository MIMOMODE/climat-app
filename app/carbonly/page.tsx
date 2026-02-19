'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Target, Download, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';

interface Activity {
  id: number;
  type: 'Driving' | 'Flying' | 'Energy';
  amount: number;
  emissions: number;
  date: string;
}

export default function Carbonly() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [totalEmissions, setTotalEmissions] = useState(0);
  const [rank, setRank] = useState(4532);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [activityType, setActivityType] = useState<'Driving' | 'Flying' | 'Energy'>('Driving');
  const [activityAmount, setActivityAmount] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = getFromStorage<Activity[]>('carbonly_activities', []);
    const totalEmission = getFromStorage<number>('carbonly_total', 0);
    const userRank = getFromStorage<number>('carbonly_rank', 4532);
    
    setActivities(saved);
    setTotalEmissions(totalEmission);
    setRank(userRank);
  }, []);

  useEffect(() => {
    if (activities.length > 0) {
      saveToStorage('carbonly_activities', activities);
      const total = activities.reduce((sum, a) => sum + a.emissions, 0);
      setTotalEmissions(total);
      saveToStorage('carbonly_total', total);
    }
  }, [activities]);

  const handleLogActivity = useCallback(async () => {
    if (!activityAmount) {
      showToast('Please enter an amount', 'warning');
      return;
    }

    setLoading(true);
    const emissionFactors = { Driving: 0.21, Flying: 0.09, Energy: 0.48 };
    const amount = parseFloat(activityAmount);
    const emissions = parseFloat((amount * emissionFactors[activityType]).toFixed(2));
    
    const response = await generateAIResponse({
      type: 'carbon_log',
      context: { activity: activityType, amount: emissions.toFixed(1) }
    });

    const newActivity: Activity = {
      id: Date.now(),
      type: activityType,
      amount,
      emissions,
      date: new Date().toISOString().split('T')[0]
    };

    setActivities([...activities, newActivity]);
    setActivityAmount('');
    setShowActivityForm(false);
    setLoading(false);
    showToast(response, 'success');
  }, [activityType, activityAmount, activities]);

  const handleSetGoal = useCallback(async () => {
    if (!goalTarget) {
      showToast('Please enter a goal target', 'warning');
      return;
    }

    setLoading(true);
    const response = await generateAIResponse({
      type: 'carbon_goal',
      context: { target: goalTarget, date: '2024-03-31' }
    });

    setRank(Math.max(1, rank - 50));
    saveToStorage('carbonly_rank', Math.max(1, rank - 50));
    setGoalTarget('');
    setShowGoalForm(false);
    setLoading(false);
    showToast(response, 'success');
  }, [goalTarget, rank]);

  const handleExportReport = async () => {
    showToast('Generating report...', 'info');
    await new Promise(r => setTimeout(r, 1500));
    showToast('Report downloaded! Check your downloads folder.', 'success');
  };

  const carbonData = [
    { month: 'Jan', carbon: 2400 + totalEmissions * 0.8, target: 2000 },
    { month: 'Feb', carbon: 2210 + totalEmissions * 0.7, target: 1900 },
    { month: 'Mar', carbon: 1900 + totalEmissions, target: 1800 },
  ];

  const activityBreakdown = activities.reduce((acc, a) => {
    const existing = acc.find(x => x.name === a.type);
    if (existing) existing.value += a.emissions;
    else acc.push({ name: a.type, value: a.emissions, color: a.type === 'Driving' ? '#ef4444' : a.type === 'Flying' ? '#f97316' : '#eab308' });
    return acc;
  }, [] as any[]);

  const leaderboard = [
    { rank: 1, name: 'Alex Chen', reduction: '45%', badge: '🏆' },
    { rank: 2, name: 'Jordan Smith', reduction: '38%', badge: '🥈' },
    { rank: 3, name: 'Casey Green', reduction: '32%', badge: '🥉' },
    { rank: 4, name: 'You', reduction: `${Math.max(0, 28 + (10 * (activities.length / 10)))}%`, badge: '⭐', highlight: true },
  ];
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b border-green-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-green-700 dark:text-green-400">Carbonly</h1>
          </div>
          <div className="flex gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={() => showToast('Settings panel coming soon!', 'info')}>Settings</Button>
            <Button size="sm" onClick={handleExportReport} className="bg-green-600 hover:bg-green-700">Export Report</Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Total This Month</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-green-600">{totalEmissions.toFixed(1)}</div><p className="text-sm text-slate-600 dark:text-slate-400 mt-1">kg CO2</p></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Activities Logged</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-blue-600">{activities.length}</div><p className="text-sm text-slate-600 dark:text-slate-400 mt-1">this month</p></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Reduction Rate</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-emerald-600">{Math.max(0, 28 + (10 * (activities.length / 10))).toFixed(0)}%</div><p className="text-sm text-slate-600 dark:text-slate-400 mt-1">vs baseline</p></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Leaderboard Rank</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-amber-600">#{rank}</div><p className="text-sm text-slate-600 dark:text-slate-400 mt-1">out of 50K+</p></CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2 bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader><CardTitle>Carbon Emissions Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={carbonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="carbon" stroke="#ef4444" name="Actual" strokeWidth={2} />
                  <Line type="monotone" dataKey="target" stroke="#22c55e" name="Target" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader><CardTitle>Emission Sources</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={activityBreakdown.length > 0 ? activityBreakdown : [{name: 'No data', value: 1, color: '#ccc'}]} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                    {(activityBreakdown.length > 0 ? activityBreakdown : [{color: '#ccc'}]).map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader><CardTitle>Recent Activities</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400 text-center py-8">No activities logged yet. Start tracking!</p>
              ) : (
                activities.slice().reverse().map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                    <div><p className="font-medium">{a.type}</p><p className="text-sm text-slate-600 dark:text-slate-400">{a.amount} {a.type === 'Energy' ? 'kWh' : 'km'}</p></div>
                    <div className="text-right"><p className="font-medium text-red-600">{a.emissions} kg CO2</p><p className="text-xs text-slate-600">{a.date}</p></div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50">
            <CardHeader><CardTitle>Leaderboard</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {leaderboard.map((e) => (
                <div key={e.rank} className={`flex items-center justify-between p-3 rounded-lg ${e.highlight ? 'bg-green-100/50 dark:bg-green-900/20 border border-green-300/50' : 'bg-slate-50 dark:bg-slate-900/50'}`}>
                  <div className="flex items-center gap-3 flex-1"><span className="text-lg">{e.badge}</span><span className="font-medium">{e.name}</span></div>
                  <span className="text-sm font-semibold text-emerald-600">{e.reduction}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-100/50 to-emerald-100/50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-300/50 dark:border-green-800/50">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2"><Plus className="w-5 h-5 text-green-600" /><CardTitle>Log Activity</CardTitle></div>
              <CardDescription>Track your carbon-generating activities</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setShowActivityForm(!showActivityForm)} className="w-full bg-green-600 hover:bg-green-700">Log Activity</Button>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-100/50 to-cyan-100/50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-300/50 dark:border-blue-800/50">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2"><Target className="w-5 h-5 text-blue-600" /><CardTitle>Set Goal</CardTitle></div>
              <CardDescription>Create a carbon reduction goal</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setShowGoalForm(!showGoalForm)} className="w-full bg-blue-600 hover:bg-blue-700">Set Goal</Button>
            </CardContent>
          </Card>
        </div>

        {showActivityForm && (
          <Card className="bg-white/50 dark:bg-slate-800/50 border-green-200/50 dark:border-slate-700/50 mb-8">
            <CardHeader><CardTitle>Log New Activity</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Activity Type</label>
                  <select value={activityType} onChange={(e) => setActivityType(e.target.value as any)} className="w-full border rounded px-3 py-2">
                    <option value="Driving">Driving</option><option value="Flying">Flying</option><option value="Energy">Energy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Amount ({activityType === 'Energy' ? 'kWh' : 'km'})</label>
                  <input type="number" value={activityAmount} onChange={(e) => setActivityAmount(e.target.value)} placeholder="Enter amount" className="w-full border rounded px-3 py-2" />
                </div>
                <div className="flex gap-2 mt-6">
                  <Button onClick={handleLogActivity} disabled={loading} className="flex-1 bg-green-600">Log</Button>
                  <Button onClick={() => setShowActivityForm(false)} variant="outline" className="flex-1">Cancel</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {showGoalForm && (
          <Card className="bg-white/50 dark:bg-slate-800/50 border-blue-200/50 dark:border-slate-700/50 mb-8">
            <CardHeader><CardTitle>Set Reduction Goal</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Target Reduction (kg CO₂)</label>
                  <input type="number" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} placeholder="e.g., 100" className="w-full border rounded px-3 py-2" />
                </div>
                <div />
                <div className="flex gap-2 mt-6">
                  <Button onClick={handleSetGoal} disabled={loading} className="flex-1 bg-blue-600">Set Goal</Button>
                  <Button onClick={() => setShowGoalForm(false)} variant="outline" className="flex-1">Cancel</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
