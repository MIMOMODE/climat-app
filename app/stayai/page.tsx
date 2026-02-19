'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, MapPin, Star, MessageCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';

interface Order { id: number; items: string; status: string; total: number; date: string; }

const recommendations = [
  { id: 1, name: 'Luna Park Italian', type: 'Restaurant', rating: 4.8, distance: '0.3 km', price: '$$' },
  { id: 2, name: 'Zen Garden Spa', type: 'Wellness', rating: 4.9, distance: '0.8 km', price: '$$$' },
  { id: 3, name: 'Night Sky Rooftop Bar', type: 'Bar', rating: 4.6, distance: '1.2 km', price: '$$' },
];

const roomServiceItems = [
  { id: 1, name: 'Grilled Salmon Fillet', price: 24 },
  { id: 2, name: 'Caesar Salad', price: 12 },
  { id: 3, name: 'Chocolate Cake', price: 8 },
  { id: 4, name: 'Fresh Juice', price: 6 },
];

export default function StayAI() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<typeof roomServiceItems[]>([]);
  const [messages, setMessages] = useState<Array<{role: 'user'|'ai', text: string}>>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOrders(getFromStorage('stayai_orders', []));
    setMessages(getFromStorage('stayai_messages', [{ role: 'ai', text: 'Welcome to StayAI! I\'m your concierge. How can I make your stay amazing?' }]));
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!inputValue.trim()) return;

    const userMsg = { role: 'user' as const, text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    const response = await generateAIResponse({ type: 'stayai_concierge', input: inputValue });
    const aiMsg = { role: 'ai' as const, text: response };
    
    setMessages(prev => [...prev, aiMsg]);
    saveToStorage('stayai_messages', [...messages, userMsg, aiMsg]);
    setLoading(false);
  }, [inputValue, messages]);

  const addToCart = (item: typeof roomServiceItems[0]) => {
    setCart([...cart, item]);
    showToast(`${item.name} added to cart!`, 'success');
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      showToast('Cart is empty', 'warning');
      return;
    }

    setLoading(true);
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    await generateAIResponse({ type: 'stayai_service', context: { time: '15-20' } });

    const order: Order = {
      id: Date.now(),
      items: cart.map(i => i.name).join(', '),
      status: 'Preparing',
      total,
      date: new Date().toISOString().split('T')[0]
    };

    setOrders([...orders, order]);
    saveToStorage('stayai_orders', [...orders, order]);
    setCart([]);
    setLoading(false);
    showToast('Order placed! Food arriving in 15-20 minutes', 'success');
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-purple-700 dark:text-purple-400">StayAI</h1>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Concierge Chat */}
          <Card className="lg:col-span-2 bg-white/50 dark:bg-slate-800/50">
            <CardHeader><CardTitle className="flex items-center gap-2"><MessageCircle className="w-5 h-5" />Concierge Chat</CardTitle></CardHeader>
            <CardContent className="flex flex-col h-96">
              <div className="flex-1 overflow-y-auto space-y-3 mb-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-purple-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Ask your concierge..." />
                <Button onClick={handleSendMessage} disabled={loading}><Send className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card className="bg-white/50 dark:bg-slate-800/50 h-fit">
            <CardHeader><CardTitle className="text-base">Local Picks</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map(rec => (
                <button key={rec.id} className="w-full text-left p-3 bg-slate-50 dark:bg-slate-900/50 rounded hover:bg-purple-50 transition border">
                  <p className="font-semibold text-sm">{rec.name}</p>
                  <p className="text-xs text-slate-500">{rec.type}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs">★ {rec.rating} • {rec.distance}</span>
                    <span className="text-xs font-semibold">{rec.price}</span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Room Service */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <Card className="lg:col-span-2 bg-white/50 dark:bg-slate-800/50">
            <CardHeader><CardTitle>Room Service Menu</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roomServiceItems.map(item => (
                <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-slate-600">${item.price}</p>
                  <Button size="sm" onClick={() => addToCart(item)} className="mt-2 w-full">Add to Cart</Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card className="bg-white/50 dark:bg-slate-800/50 h-fit">
            <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart className="w-4 h-4" />Cart</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <p className="text-slate-500 text-sm">Cart is empty</p>
              ) : (
                <div className="space-y-2">
                  {cart.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{item.name}</span>
                      <span>${item.price}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-4 border-t">
                <div className="flex justify-between font-semibold mb-3">
                  <span>Total:</span>
                  <span>${totalCartPrice}</span>
                </div>
                <Button onClick={handleCheckout} disabled={cart.length === 0 || loading} className="w-full">Order Now</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order History */}
        {orders.length > 0 && (
          <Card className="bg-white/50 dark:bg-slate-800/50 mt-6">
            <CardHeader><CardTitle>Order History</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {orders.slice().reverse().map(order => (
                <div key={order.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-sm">{order.items}</p>
                      <p className="text-xs text-slate-500">{order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${order.total}</p>
                      <p className={`text-xs ${order.status === 'Preparing' ? 'text-orange-600' : 'text-green-600'}`}>{order.status}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
