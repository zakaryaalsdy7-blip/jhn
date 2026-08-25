'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { DollarSign } from 'lucide-react';
export default function AdminCommissionsPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    setOrders(db.getOrders());
  }, [router]);
  const totalCommission = orders.reduce((s, o) => s + o.commission, 0);
  const totalVendorEarnings = orders.reduce((s, o) => s + o.vendorEarnings, 0);
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-bold">العودة</Link>
          <h1 className="text-xl font-bold">العمولات والارباح</h1>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-10 h-10 text-rose-600 mb-2" /><p className="text-sm text-gray-600">ايرادات المنصة</p><p className="text-2xl font-bold text-rose-600">{formatPrice(totalCommission)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-10 h-10 text-green-600 mb-2" /><p className="text-sm text-gray-600">ارباح البائعين</p><p className="text-2xl font-bold text-green-600">{formatPrice(totalVendorEarnings)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-10 h-10 text-blue-600 mb-2" /><p className="text-sm text-gray-600">اجمالي المبيعات</p><p className="text-2xl font-bold">{formatPrice(orders.reduce((s, o) => s + o.total, 0))}</p></div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-xl font-bold mb-4">تفاصيل العمولات</h2>
          <div className="space-y-3">
            {orders.map(o => (
              <div key={o.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div><p className="font-medium">طلب #{o.id}</p><p className="text-sm text-gray-600">{o.customerName} - {formatPrice(o.total)}</p></div>
                <div className="text-left"><p className="text-sm text-gray-600">عمولة المنصة</p><p className="font-bold text-rose-600">{formatPrice(o.commission)}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}