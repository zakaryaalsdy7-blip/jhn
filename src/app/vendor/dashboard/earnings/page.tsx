'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { DollarSign, TrendingUp } from 'lucide-react';
export default function VendorEarningsPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'vendor') { router.push('/login'); return; }
    const v = db.getVendors().find(v => v.email === user.data.email);
    if (v) setVendor(v);
  }, [router]);
  if (!vendor) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/vendor/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">ع</div>
            <span className="font-bold">{vendor.storeName}</span>
          </Link>
          <Link href="/vendor/dashboard" className="text-sm">العودة</Link>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">الارباح والسحب</h1>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-10 h-10 text-rose-600 mb-2" /><p className="text-sm text-gray-600">اجمالي الارباح</p><p className="text-2xl font-bold">{formatPrice(vendor.totalEarnings)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><TrendingUp className="w-10 h-10 text-green-600 mb-2" /><p className="text-sm text-gray-600">الرصيد المتاح</p><p className="text-2xl font-bold text-green-600">{formatPrice(vendor.availableBalance)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-10 h-10 text-amber-600 mb-2" /><p className="text-sm text-gray-600">نسبة العمولة</p><p className="text-2xl font-bold">{vendor.commissionRate || 15}%</p></div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-xl font-bold mb-4">طلب سحب الارباح</h2>
          <p className="text-gray-600 mb-4">الحد الادنى للسحب: 5,000 ر.ي</p>
          <button className="px-6 py-3 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700">طلب سحب</button>
        </div>
      </div>
    </div>
  );
}