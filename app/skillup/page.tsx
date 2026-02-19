'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Trophy, Users, Play, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';

interface Course { id: number; name: string; progress: number; status: 'enrolled' | 'completed'; }
interface Badge { id: number; name: string; earned: boolean; date?: string; }

const availableCourses = [
  { id: 1, name: 'Advanced React Patterns', instructor: 'Sarah Chen', rating: 4.9, duration: '4 weeks' },
  { id: 2, name: 'Data Science Fundamentals', instructor: 'James Watson', rating: 4.8, duration: '6 weeks' },
  { id: 3, name: 'UI/UX Design Mastery', instructor: 'Alex Morgan', rating: 4.7, duration: '8 weeks' },
  { id: 4, name: 'Cloud Architecture', instructor: 'Mike Kumar', rating: 4.9, duration: '5 weeks' },
];

const badges = [
  { id: 1, name: 'First Steps', icon: '🎯', desc: 'Complete your first course' },
  { id: 2, name: 'Knowledge Seeker', icon: '📚', desc: 'Enroll in 3 courses' },
  { id: 3, name: 'Master Achiever', icon: '🏆', desc: 'Complete 5 courses' },
  { id: 4, name: 'Speed Learner', icon: '⚡', desc: 'Complete course in 2 weeks' },
];

export default function SkillUP() {
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEnrolledCourses(getFromStorage('skillup_courses', []));
    setEarnedBadges(getFromStorage('skillup_badges', []));
  }, []);

  const handleEnrollCourse = useCallback(async (courseId: number) => {
    const course = availableCourses.find(c => c.id === courseId);
    if (!course) return;

    setLoading(true);
    const response = await generateAIResponse({
      type: 'skillup_course',
      context: { course: course.name, hours: '40' }
    });

    const newCourse: Course = {
      id: courseId,
      name: course.name,
      progress: 0,
      status: 'enrolled'
    };

    setEnrolledCourses([...enrolledCourses, newCourse]);
    saveToStorage('skillup_courses', [...enrolledCourses, newCourse]);
    setLoading(false);
    showToast(response, 'success');
  }, [enrolledCourses]);

  const handleCompleteLesson = async (courseId: number) => {
    const updated = enrolledCourses.map(c => {
      if (c.id === courseId) {
        const newProgress = Math.min(c.progress + 25, 100);
        if (newProgress === 100 && !earnedBadges.find(b => b.id === 1)) {
          const newBadge: Badge = { id: 1, name: 'First Steps', earned: true, date: new Date().toISOString().split('T')[0] };
          setEarnedBadges([...earnedBadges, newBadge]);
          saveToStorage('skillup_badges', [...earnedBadges, newBadge]);
          showToast('🏆 Badge earned: First Steps!', 'success');
        }
        return { ...c, progress: newProgress, status: newProgress === 100 ? 'completed' : 'enrolled' };
      }
      return c;
    });
    setEnrolledCourses(updated);
    saveToStorage('skillup_courses', updated);
    showToast('Lesson completed!', 'success');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">SkillUP</h1>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Courses Enrolled</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-yellow-600">{enrolledCourses.length}</div></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Completed</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-green-600">{enrolledCourses.filter(c => c.status === 'completed').length}</div></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Badges Earned</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-purple-600">{earnedBadges.length}</div></CardContent>
          </Card>
        </div>

        {/* Available Courses */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-8">
          <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" />Explore Courses</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableCourses.map(course => {
              const isEnrolled = enrolledCourses.find(c => c.id === course.id);
              return (
                <div key={course.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border">
                  <p className="font-semibold">{course.name}</p>
                  <p className="text-xs text-slate-500">{course.instructor}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs">★ {course.rating}</span>
                    <Button size="sm" onClick={() => handleEnrollCourse(course.id)} disabled={isEnrolled || loading} variant={isEnrolled ? 'outline' : 'default'}>
                      {isEnrolled ? 'Enrolled' : 'Enroll'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Enrolled Courses */}
        {enrolledCourses.length > 0 && (
          <Card className="bg-white/50 dark:bg-slate-800/50 mb-8">
            <CardHeader><CardTitle>My Learning Path</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {enrolledCourses.map(course => (
                <div key={course.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">{course.name}</p>
                      <p className="text-xs text-slate-500">Progress: {course.progress}%</p>
                    </div>
                    {course.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-600" />}
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
                    <div className="bg-yellow-600 h-2 rounded-full" style={{ width: `${course.progress}%` }} />
                  </div>
                  {course.status !== 'completed' && (
                    <Button size="sm" onClick={() => handleCompleteLesson(course.id)} className="w-full"><Play className="w-4 h-4 mr-2" />Continue Learning</Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Badges */}
        <Card className="bg-white/50 dark:bg-slate-800/50">
          <CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5" />Achievements</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {badges.map(badge => {
              const earned = earnedBadges.find(b => b.id === badge.id);
              return (
                <div key={badge.id} className={`p-4 rounded-lg text-center border-2 ${earned ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-400' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 opacity-50'}`}>
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className="text-xs font-semibold">{badge.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{badge.desc}</p>
                  {earned && <p className="text-xs text-green-600 mt-2">✓ Earned</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
