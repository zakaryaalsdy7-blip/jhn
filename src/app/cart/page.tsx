'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { db, formatPrice } from '@/lib/store';
export default function CartPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { setItems(db.getCart()); }, []);
  const updateQty = (id: string, qty: number) => {
    const updated = items.map(i => i.productId === id ? { ...i, qty } : i).filter(i => i.qty > 0);
    setItems(updated); db.saveCart(updated);
  };
  const removeItem = (id: string) => {
    const updated = items.filter(i => i.productId !== id);
    setItems(updated); db.saveCart(updated);
  };
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">سلتك فارغة</h2>
          <Link href="/products" className="inline-block px-8 py-3 bg-rose-600 text-white rounded-full mt-4">تسوق الان</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">سلة المشتريات</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={item.productId} className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border">
                <img src={item.image} className="w-24 h-24 object-cover rounded-xl" />
                <div className="flex-1">
                  <h3 className="font-bold">{item.name}</h3>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border rounded-full">
                      <button onClick={() => updateQty(item.productId, item.qty - 1)} className="p-2"><Minus className="w-4 h-4" /></button>
                      <span className="px-3 font-semibold">{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, item.qty + 1)} className="p-2"><Plus className="w-4 h-4" /></button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-rose-600">{formatPrice(item.price * item.qty)}</span>
                      <button onClick={() => removeItem(item.productId)} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border h-fit">
            <h3 className="text-xl font-bold mb-4">ملخص الطلب</h3>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between"><span>المجموع</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between"><span>الشحن</span><span className="text-green-600">مجاني</span></div>
            </div>
            <div className="border-t pt-4 mb-4"><div className="flex justify-between text-xl font-bold"><span>الاجمالي</span><span className="text-rose-600">{formatPrice(total)}</span></div></div>
            <Link href="/checkout" className="block w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold text-center flex items-center justify-center gap-2">
              اتمام الشراء <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}