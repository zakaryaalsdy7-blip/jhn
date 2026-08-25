'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { CheckCircle, XCircle } from 'lucide-react';
export default function AdminVendorsPage() {
  const router = useRouter();
  const [vendors, setVendors] = useState<any[]>([]);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    setVendors(db.getVendors());
  }, [router]);
  const toggleApproval = (id: string) => {
    const v = db.getVendors();
    const idx = v.findIndex(x => x.id === id);
    if (idx !== -1) { v[idx].isApproved = !v[idx].isApproved; db.saveVendors(v); setVendors(db.getVendors()); }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-bold">العودة</Link>
          <h1 className="text-xl font-bold">ادارة البائعين</h1>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold">المتجر</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">البريد</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الهاتف</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الارباح</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">الحالة</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">اجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vendors.map(v => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4"><p className="font-medium">{v.storeName}</p><p className="text-xs text-gray-500">{v.name}</p></td>
                    <td className="px-6 py-4 text-sm">{v.email}</td>
                    <td className="px-6 py-4 text-sm hidden md:table-cell">{v.phone}</td>
                    <td className="px-6 py-4 font-semibold hidden md:table-cell">{formatPrice(v.totalEarnings)}</td>
                    <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${v.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{v.isApproved ? 'معتمد' : 'بانتظار'}</span></td>
                    <td className="px-6 py-4">
                      <button onClick={() => toggleApproval(v.id)} className={v.isApproved ? 'p-2 hover:bg-red-50 rounded text-red-600' : 'p-2 hover:bg-green-50 rounded text-green-600'}>
                        {v.isApproved ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      </button>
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