'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
export default function VendorOrdersPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'vendor') { router.push('/login'); return; }
    const v = db.getVendors().find(v => v.email === user.data.email);
    if (v) {
      setVendor(v);
      setOrders(db.getOrders().filter(o => o.items.some(i => i.vendorId === v.id)));
    }
  }, [router]);
  if (!vendor) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  const statusColors: Record<string, string> = {
    pending: 'bg-blue-100 text-blue-700', processing: 'bg-yellow-100 text-yellow-700',
    shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700'
  };
  const statusLabels: Record<string, string> = { pending: 'جديد', processing: 'قيد التحضير', shipped: 'تم الشحن', delivered: 'مكتمل', cancelled: 'ملغى' };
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
        <h1 className="text-2xl font-bold mb-6">طلباتي ({orders.length})</h1>
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold">رقم الطلب</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">العميل</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الهاتف</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">المبلغ</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">#{o.id}</td>
                    <td className="px-6 py-4">{o.customerName}</td>
                    <td className="px-6 py-4 hidden md:table-cell">{o.customerPhone}</td>
                    <td className="px-6 py-4 font-semibold">{formatPrice(o.total)}</td>
                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[o.status]}`}>{statusLabels[o.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}