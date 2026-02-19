'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Wallet, TrendingUp, Zap, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { generateAIResponse } from '@/app/lib/simulated-ai';
import { saveToStorage, getFromStorage } from '@/app/lib/storage';
import { showToast } from '@/components/toast';

interface CartItem { id: number; name: string; price: number; quantity: number; }
interface Purchase { id: number; items: string[]; total: number; date: string; }

const nfts = [
  { id: 1, name: 'Crypto Punk #001', price: 2.5, collection: 'Punks', img: '🤖', sales: 324 },
  { id: 2, name: 'Pixel Art Collectible', price: 0.8, collection: 'Pixels', img: '🎨', sales: 156 },
  { id: 3, name: 'Virtual Land Parcel', price: 5.0, collection: 'Metaverse', img: '🏞️', sales: 89 },
  { id: 4, name: 'Digital Artwork', price: 1.2, collection: 'Art', img: '🖼️', sales: 203 },
  { id: 5, name: 'Gaming Avatar', price: 1.8, collection: 'Gaming', img: '🎮', sales: 412 },
  { id: 6, name: 'Music NFT', price: 0.5, collection: 'Music', img: '🎵', sales: 178 },
];

export default function LAUNCHY() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterCollection, setFilterCollection] = useState('All');

  useEffect(() => {
    setCart(getFromStorage('launchy_cart', []));
    setPurchases(getFromStorage('launchy_purchases', []));
  }, []);

  const handleAddToCart = useCallback((nft: typeof nfts[0]) => {
    const existing = cart.find(item => item.id === nft.id);
    if (existing) {
      const updated = cart.map(item => 
        item.id === nft.id ? { ...item, quantity: item.quantity + 1 } : item
      );
      setCart(updated);
      saveToStorage('launchy_cart', updated);
    } else {
      const newCart = [...cart, { id: nft.id, name: nft.name, price: nft.price, quantity: 1 }];
      setCart(newCart);
      saveToStorage('launchy_cart', newCart);
    }
    showToast(`${nft.name} added to cart!`, 'success');
  }, [cart]);

  const handleRemoveFromCart = (id: number) => {
    const updated = cart.filter(item => item.id !== id);
    setCart(updated);
    saveToStorage('launchy_cart', updated);
    showToast('Item removed from cart', 'info');
  };

  const handleQuantityChange = (id: number, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(id);
      return;
    }
    const updated = cart.map(item => item.id === id ? { ...item, quantity: qty } : item);
    setCart(updated);
    saveToStorage('launchy_cart', updated);
  };

  const handleConnectWallet = async () => {
    setLoading(true);
    await generateAIResponse({ type: 'launchy_cart', context: { count: '1' } });
    setWalletConnected(true);
    setLoading(false);
    showToast('Wallet connected successfully!', 'success');
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      showToast('Cart is empty', 'warning');
      return;
    }
    if (!walletConnected) {
      showToast('Please connect wallet first', 'warning');
      return;
    }

    setLoading(true);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    await generateAIResponse({ type: 'launchy_checkout', context: { count: cart.length.toString(), price: total.toFixed(2) } });

    const purchase: Purchase = {
      id: Date.now(),
      items: cart.map(item => `${item.name} x${item.quantity}`),
      total,
      date: new Date().toISOString().split('T')[0]
    };

    setPurchases([...purchases, purchase]);
    saveToStorage('launchy_purchases', [...purchases, purchase]);
    setCart([]);
    saveToStorage('launchy_cart', []);
    setLoading(false);
    showToast('Transaction complete! Check your wallet', 'success');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const filteredNFTs = filterCollection === 'All' ? nfts : nfts.filter(n => n.collection === filterCollection);

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-950 dark:to-slate-900">
      <nav className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">LAUNCHY</h1>
          </div>
          <ThemeToggle />
          <Button variant={walletConnected ? 'default' : 'outline'} onClick={handleConnectWallet} disabled={walletConnected || loading}>
            <Wallet className="w-4 h-4 mr-2" />
            {walletConnected ? 'Connected' : 'Connect Wallet'}
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Items in Cart</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-indigo-600">{cart.length}</div></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Total Value</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-purple-600">{cartTotal.toFixed(2)} ETH</div></CardContent>
          </Card>
          <Card className="bg-white/50 dark:bg-slate-800/50">
            <CardHeader className="pb-3"><CardTitle className="text-sm">Purchases</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold text-green-600">{purchases.length}</div></CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* NFT Marketplace */}
          <div className="lg:col-span-2">
            <Card className="bg-white/50 dark:bg-slate-800/50 mb-6">
              <CardHeader><CardTitle>Filter by Collection</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {['All', 'Punks', 'Pixels', 'Metaverse', 'Art', 'Gaming', 'Music'].map(collection => (
                  <Button key={collection} size="sm" variant={filterCollection === collection ? 'default' : 'outline'} onClick={() => setFilterCollection(collection)}>
                    {collection}
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white/50 dark:bg-slate-800/50">
              <CardHeader><CardTitle>NFT Marketplace</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNFTs.map(nft => (
                  <div key={nft.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded border hover:border-indigo-500 transition">
                    <div className="text-4xl mb-3">{nft.img}</div>
                    <p className="font-semibold">{nft.name}</p>
                    <p className="text-xs text-slate-500 mb-2">{nft.collection}</p>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-indigo-600">{nft.price} ETH</span>
                      <Button size="sm" onClick={() => handleAddToCart(nft)}><Plus className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Shopping Cart */}
          <div className="space-y-6">
            <Card className="bg-white/50 dark:bg-slate-800/50">
              <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart className="w-5 h-5" />Cart</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {cart.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">Cart is empty</p>
                ) : (
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500">{item.price} ETH</p>
                          </div>
                          <button onClick={() => handleRemoveFromCart(item.id)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 justify-between">
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)} className="p-1 hover:bg-slate-200 rounded">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm">{item.quantity}</span>
                            <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)} className="p-1 hover:bg-slate-200 rounded">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-xs font-semibold">{(item.price * item.quantity).toFixed(2)} ETH</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {cart.length > 0 && (
                  <div className="pt-4 border-t space-y-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total:</span>
                      <span className="text-indigo-600">{cartTotal.toFixed(2)} ETH</span>
                    </div>
                    <Button onClick={handleCheckout} disabled={!walletConnected || loading} className="w-full"><Zap className="w-4 h-4 mr-2" />Checkout</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Purchase History */}
            {purchases.length > 0 && (
              <Card className="bg-white/50 dark:bg-slate-800/50">
                <CardHeader><CardTitle className="text-base">Purchase History</CardTitle></CardHeader>
                <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                  {purchases.slice().reverse().map(purchase => (
                    <div key={purchase.id} className="p-2 bg-slate-50 dark:bg-slate-900/50 rounded text-xs">
                      <p className="font-semibold mb-1">{purchase.items.length} items</p>
                      <p className="text-slate-500">{purchase.date}</p>
                      <p className="text-indigo-600 font-semibold">{purchase.total.toFixed(2)} ETH</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
