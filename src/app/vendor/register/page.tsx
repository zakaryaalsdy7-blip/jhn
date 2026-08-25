'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/store';
export default function VendorRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', storeName: '' });
  const [error, setError] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vendors = db.getVendors();
    if (vendors.find(v => v.email === form.email)) { setError('البريد مسجل مسبقاً'); return; }
    vendors.push({
      id: 'v' + Date.now(), name: form.name, email: form.email, password: form.password,
      storeName: form.storeName, phone: form.phone, isApproved: false,
      totalEarnings: 0, availableBalance: 0, createdAt: new Date().toISOString()
    });
    db.saveVendors(vendors);
    alert('تم التسجيل! سيتم مراجعة طلبك من الإدارة');
    router.push('/login');
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold">💼</div>
          <h1 className="text-3xl font-bold gradient-text mb-2">انضم كبائع</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">{error}</div>}
          <div className="grid md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-2">الاسم الكامل *</label><input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-2">البريد *</label><input type="email" required value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-2">كلمة المرور *</label><input type="password" required value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-2">الجوال *</label><input type="tel" required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">اسم المتجر *</label><input type="text" required value={form.storeName} onChange={(e) => setForm({...form, storeName: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
          </div>
          <button type="submit" className="w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-xl">تسجيل الحساب</button>
          <div className="text-center text-sm">
            لديك حساب؟ <Link href="/login" className="text-rose-600 font-medium">سجل دخولك</Link>
          </div>
        </form>
      </div>
    </div>
  );
}