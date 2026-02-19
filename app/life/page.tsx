'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Heart, Activity, Apple } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface VitalReading { id: number; type: string; value: number; unit: string; date: string; }
interface MealLog { id: number; name: string; calories: number; time: string; date: string; }

export default function LIFE() {
  const [vitals, setVitals] = useState<VitalReading[]>([]);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [heartRate, setHeartRate] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setVitals(getFromStorage('life_vitals', []));
    setMeals(getFromStorage('life_meals', []));
  }, []);

  const handleLogVital = useCallback(async () => {
    if (!heartRate) {
      showToast('Please enter heart rate', 'warning');
      return;
    }

    setLoading(true);
    const response = await generateAIResponse({ type: 'life_vitals', context: { metric: 'heart rate' } });

    const vital: VitalReading = {
      id: Date.now(),
      type: 'Heart Rate',
      value: parseInt(heartRate),
      unit: 'bpm',
      date: new Date().toISOString().split('T')[0]
    };

    setVitals([...vitals, vital]);
    saveToStorage('life_vitals', [...vitals, vital]);
    setHeartRate('');
    setLoading(false);
    showToast(response, 'success');
  }, [heartRate, vitals]);

  const handleLogMeal = useCallback(async () => {
    if (!mealName || !mealCalories) {
      showToast('Please enter meal details', 'warning');
      return;
    }

    setLoading(true);
    const response = await generateAIResponse({ type: 'life_vitals', context: { metric: 'nutrition' } });

    const meal: MealLog = {
      id: Date.now(),
      name: mealName,
      calories: parseInt(mealCalories),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split('T')[0]
    };

    setMeals([...meals, meal]);
    saveToStorage('life_meals', [...meals, meal]);
    setMealName('');
    setMealCalories('');
    setLoading(false);
    showToast(response, 'success');
  }, [mealName, mealCalories, meals]);

  const dailyCalories = meals.reduce((sum, m) => sum + m.calories, 0);
  const avgHeartRate = vitals.length > 0 ? Math.round(vitals.reduce((sum, v) => sum + v.value, 0) / vitals.length) : 72;

  const healthData = [
    { day: 'Mon', steps: 8200, calories: 2100 },
    { day: 'Tue', steps: 9100, calories: 2200 + dailyCalories * 0.3 },
    { day: 'Wed', steps: 7800, calories: 2000 + dailyCalories * 0.2 },
    { day: 'Today', steps: 6500 + vitals.length * 100, calories: dailyCalories },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-rose-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-red-700 dark:text-red-400">LIFE</h1>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Average Heart Rate</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-red-600">{avgHeartRate}</div><p className="text-xs text-slate-500">bpm</p></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Meals Today</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-orange-600">{meals.length}</div><p className="text-xs text-slate-500">{dailyCalories} cal</p></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Vitals Logged</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-green-600">{vitals.length}</div><p className="text-xs text-slate-500">readings</p></CardContent>
          </Card>
        </div>

        {/* Log Vitals */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
          <CardHeader><CardTitle className="flex items-center gap-2"><Heart className="w-5 h-5" />Log Vital Signs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input type="number" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} placeholder="Heart Rate (bpm)" />
              <Button onClick={handleLogVital} disabled={loading}>Log</Button>
            </div>
          </CardContent>
        </Card>

        {/* Log Meal */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
          <CardHeader><CardTitle className="flex items-center gap-2"><Apple className="w-5 h-5" />Log Meal</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Input value={mealName} onChange={(e) => setMealName(e.target.value)} placeholder="Meal name" />
              <Input type="number" value={mealCalories} onChange={(e) => setMealCalories(e.target.value)} placeholder="Calories" />
              <Button onClick={handleLogMeal} disabled={loading}>Log Meal</Button>
            </div>
          </CardContent>
        </Card>

        {/* Health Chart */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
          <CardHeader><CardTitle>Health Trends</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={healthData}>
                <CartesianGrid />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="calories" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Vitals Log */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
          <CardHeader><CardTitle>Vital Signs Log</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {vitals.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No vitals logged yet. Start tracking!</p>
            ) : (
              vitals.slice().reverse().map(v => (
                <div key={v.id} className="flex justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded">
                  <div><p className="font-semibold">{v.type}</p><p className="text-xs text-slate-500">{v.date}</p></div>
                  <p className="font-bold text-red-600">{v.value} {v.unit}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Meals Log */}
        <Card className="bg-white/50 dark:bg-slate-800/50">
          <CardHeader><CardTitle>Meals Today</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {meals.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No meals logged yet.</p>
            ) : (
              meals.map(m => (
                <div key={m.id} className="flex justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded">
                  <div><p className="font-semibold">{m.name}</p><p className="text-xs text-slate-500">{m.time}</p></div>
                  <p className="font-bold text-orange-600">{m.calories} cal</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
