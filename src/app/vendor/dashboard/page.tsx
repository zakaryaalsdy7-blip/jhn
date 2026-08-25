'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { Package, DollarSign, TrendingUp, LogOut, ShoppingBag } from 'lucide-react';
export default function VendorDashboard() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [stats, setStats] = useState({ products: 0, orders: 0, earnings: 0 });
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'vendor') { router.push('/login'); return; }
    const v = db.getVendors().find(v => v.email === user.data.email);
    if (v) {
      setVendor(v);
      const products = db.getProducts().filter(p => p.vendorId === v.id);
      const orders = db.getOrders().filter(o => o.items.some(i => i.vendorId === v.id));
      setStats({
        products: products.length,
        orders: orders.length,
        earnings: orders.reduce((s, o) => s + o.items.filter(i => i.vendorId === v.id).reduce((ss, i) => ss + i.price * i.qty, 0), 0)
      });
    }
  }, [router]);
  if (!vendor) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">ع</div>
            <div><h1 className="font-bold">{vendor.storeName}</h1><p className="text-xs text-gray-500">لوحة البائع</p></div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-sm hover:text-rose-600">الموقع</Link>
            <button onClick={() => { localStorage.removeItem('currentUser'); router.push('/login'); }} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg">
              <LogOut className="w-4 h-4" /><span className="text-sm">خروج</span>
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {!vendor.isApproved && <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6"><p className="text-amber-800">⚠️ حسابك قيد المراجعة من الإدارة</p></div>}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border"><Package className="w-8 h-8 text-blue-500 mb-2" /><p className="text-sm text-gray-600">المنتجات</p><p className="text-2xl font-bold">{stats.products}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><ShoppingBag className="w-8 h-8 text-green-500 mb-2" /><p className="text-sm text-gray-600">الطلبات</p><p className="text-2xl font-bold">{stats.orders}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-8 h-8 text-rose-500 mb-2" /><p className="text-sm text-gray-600">الارباح</p><p className="text-2xl font-bold">{formatPrice(stats.earnings)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><TrendingUp className="w-8 h-8 text-amber-500 mb-2" /><p className="text-sm text-gray-600">الرصيد</p><p className="text-2xl font-bold">{formatPrice(vendor.availableBalance)}</p></div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/vendor/dashboard/products" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><Package className="w-10 h-10 text-rose-600 mb-3" /><h3 className="font-bold text-lg">المنتجات</h3><p className="text-sm text-gray-600">اضافة وادارة</p></Link>
          <Link href="/vendor/dashboard/orders" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><ShoppingBag className="w-10 h-10 text-green-600 mb-3" /><h3 className="font-bold text-lg">الطلبات</h3><p className="text-sm text-gray-600">متابعة الطلبات</p></Link>
          <Link href="/vendor/dashboard/earnings" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><DollarSign className="w-10 h-10 text-amber-600 mb-3" /><h3 className="font-bold text-lg">الارباح</h3><p className="text-sm text-gray-600">سحب الارباح</p></Link>
        </div>
      </div>
    </div>
  );
}