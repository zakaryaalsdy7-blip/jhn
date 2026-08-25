'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { CheckCircle } from 'lucide-react';
export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '' });
  useEffect(() => {
    const cart = db.getCart();
    if (cart.length === 0) router.push('/cart');
    else setItems(cart);
  }, [router]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const commission = total * 0.15;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder = {
      id: 'ORD-' + Date.now().toString().slice(-6),
      customerName: form.name, customerPhone: form.phone,
      items: items.map(i => ({ productId: i.productId, name: i.name, qty: i.qty, price: i.price, image: i.image, vendorId: i.vendorId })),
      total, status: 'pending', address: form.address, city: form.city,
      commission, vendorEarnings: total - commission, createdAt: new Date().toISOString()
    };
    const orders = db.getOrders();
    orders.unshift(newOrder);
    db.saveOrders(orders);
    db.saveCart([]);
    setOrderId(newOrder.id);
    setDone(true);
  };
  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-lg text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-12 h-12 text-green-600" /></div>
          <h1 className="text-2xl font-bold mb-2">تم الطلب بنجاح!</h1>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="text-sm text-gray-600">رقم الطلب</div>
            <div className="text-xl font-bold text-rose-600">#{orderId}</div>
          </div>
          <Link href="/" className="block w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold">العودة للرئيسية</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">اتمام الطلب</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border">
                <h2 className="text-xl font-bold mb-4">البيانات الشخصية</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium mb-2">الاسم الكامل *</label><input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">رقم الجوال *</label><input type="tel" required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">المدينة *</label><input type="text" required value={form.city} onChange={(e) => setForm({...form, city: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">العنوان *</label><input type="text" required value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold hover:shadow-xl">تاكيد الطلب</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}