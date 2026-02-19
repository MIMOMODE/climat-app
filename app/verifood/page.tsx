'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Scan, Star, AlertCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';

interface Review { id: number; product: string; rating: number; text: string; date: string; }

const mockProducts = [
  { id: 1, name: 'Organic Bread', brand: 'EarthGrain', rating: 4.8, reviews: 324, safety: 95, allergens: 'Gluten', certified: 'Organic' },
  { id: 2, name: 'Greek Yogurt', brand: 'FarmFresh', rating: 4.9, reviews: 512, safety: 98, allergens: 'Milk', certified: 'Organic' },
  { id: 3, name: 'Wild Salmon', brand: 'OceanCatch', rating: 4.7, reviews: 189, safety: 96, allergens: 'Fish', certified: 'Sustainable' },
];

export default function VeriFood() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [barcode, setBarcode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<typeof mockProducts[0] | null>(null);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setReviews(getFromStorage('verifood_reviews', []));
  }, []);

  const handleScanBarcode = useCallback(async () => {
    if (!barcode) {
      showToast('Please enter a barcode', 'warning');
      return;
    }

    setLoading(true);
    await generateAIResponse({ type: 'verifood_scan', context: { product: mockProducts[parseInt(barcode) % 3].name } });
    
    const product = mockProducts[parseInt(barcode) % 3];
    setSelectedProduct(product);
    setLoading(false);
    showToast(`Scanned: ${product.name}`, 'success');
  }, [barcode]);

  const handleAddReview = useCallback(async () => {
    if (!selectedProduct || !newReview.trim()) {
      showToast('Please write a review', 'warning');
      return;
    }

    setLoading(true);
    await generateAIResponse({ type: 'verifood_review' });

    const review: Review = {
      id: Date.now(),
      product: selectedProduct.name,
      rating: newRating,
      text: newReview,
      date: new Date().toISOString().split('T')[0]
    };

    setReviews([...reviews, review]);
    saveToStorage('verifood_reviews', [...reviews, review]);
    setNewReview('');
    setLoading(false);
    showToast('Review posted successfully!', 'success');
  }, [selectedProduct, newReview, newRating, reviews]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">VeriFood</h1>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Scanner */}
        <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
          <CardHeader><CardTitle className="flex items-center gap-2"><Scan className="w-5 h-5" />Barcode Scanner</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Enter barcode or product number..." />
              <Button onClick={handleScanBarcode} disabled={loading}>Scan</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Details */}
          {selectedProduct && (
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-white/50 dark:bg-slate-800/50">
                <CardHeader><CardTitle>{selectedProduct.name}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Brand</p>
                      <p className="font-semibold">{selectedProduct.brand}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Safety Score</p>
                      <p className="font-semibold text-green-600">{selectedProduct.safety}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Certifications</p>
                      <p className="font-semibold">{selectedProduct.certified}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Allergens</p>
                      <p className="font-semibold">{selectedProduct.allergens}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Add Review */}
              <Card className="bg-white/50 dark:bg-slate-800/50">
                <CardHeader><CardTitle>Add Your Review</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Rating</label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(i => <button key={i} onClick={() => setNewRating(i)} className={`text-2xl ${i <= newRating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>)}
                    </div>
                  </div>
                  <textarea value={newReview} onChange={(e) => setNewReview(e.target.value)} placeholder="Write your review..." className="w-full border rounded px-3 py-2 h-24" />
                  <Button onClick={handleAddReview} disabled={loading} className="w-full">Post Review</Button>
                </CardContent>
              </Card>

              {/* Reviews */}
              <Card className="bg-white/50 dark:bg-slate-800/50">
                <CardHeader><CardTitle>Community Reviews</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {reviews.filter(r => r.product === selectedProduct.name).map(review => (
                    <div key={review.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex gap-1">{[...Array(review.rating)].map((_, i) => <span key={i} className="text-yellow-400">★</span>)}</div>
                        <span className="text-xs text-slate-500">{review.date}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{review.text}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products List */}
          <Card className="bg-white/50 dark:bg-slate-800/50 h-fit">
            <CardHeader><CardTitle className="text-base">Popular Products</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {mockProducts.map(product => (
                <button key={product.id} onClick={() => setSelectedProduct(product)} className={`w-full text-left p-3 rounded border-2 transition ${selectedProduct?.id === product.id ? 'border-emerald-500 bg-emerald-50' : 'border-transparent hover:bg-slate-50'}`}>
                  <p className="font-semibold text-sm">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.brand}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">★ {product.rating}</span>
                    <span className="text-xs text-slate-500">({product.reviews})</span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
