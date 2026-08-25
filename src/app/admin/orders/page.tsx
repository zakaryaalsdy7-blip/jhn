'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    setOrders(db.getOrders());
  }, [router]);
  const updateStatus = (id: string, status: string) => {
    const o = db.getOrders();
    const idx = o.findIndex(x => x.id === id);
    if (idx !== -1) { o[idx].status = status; db.saveOrders(o); setOrders(db.getOrders()); }
  };
  const statusColors: Record<string, string> = {
    pending: 'bg-blue-100 text-blue-700', processing: 'bg-yellow-100 text-yellow-700',
    shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700'
  };
  const statusLabels: Record<string, string> = { pending: 'جديد', processing: 'قيد التحضير', shipped: 'تم الشحن', delivered: 'مكتمل', cancelled: 'ملغى' };
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-bold">العودة</Link>
          <h1 className="text-xl font-bold">جميع الطلبات</h1>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold">رقم الطلب</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">العميل</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الهاتف</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">المبلغ</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">عمولة المنصة</th>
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
                    <td className="px-6 py-4 hidden md:table-cell text-rose-600 font-semibold">{formatPrice(o.commission)}</td>
                    <td className="px-6 py-4">
                      <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[o.status]}`}>
                        <option value="pending">جديد</option><option value="processing">قيد التحضير</option><option value="shipped">تم الشحن</option><option value="delivered">مكتمل</option><option value="cancelled">ملغى</option>
                      </select>
                    </td>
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