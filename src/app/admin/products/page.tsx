'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    setProducts(db.getProducts());
  }, [router]);
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-bold">العودة</Link>
          <h1 className="text-xl font-bold">جميع المنتجات ({products.length})</h1>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold">المنتج</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">البائع</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">السعر</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><img src={p.images[0]} className="w-12 h-12 object-cover rounded-lg" /><span className="font-medium">{p.name}</span></div></td>
                    <td className="px-6 py-4 hidden md:table-cell">{p.vendorName}</td>
                    <td className="px-6 py-4 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {p.status === 'approved' ? 'معتمد' : p.status === 'pending' ? 'بانتظار' : 'مرفوض'}
                      </span>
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