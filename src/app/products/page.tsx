'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, Search } from 'lucide-react';
import { db, formatPrice } from '@/lib/store';
export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  useEffect(() => { setProducts(db.getProducts().filter(p => p.status === 'approved')); }, []);
  let filtered = products.filter(p => {
    if (cat !== 'all' && p.category !== cat) return false;
    if (search && !p.name.includes(search)) return false;
    return true;
  });
  if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">ع</div>
            <span className="text-xl font-bold">منصة العطور</span>
          </Link>
          <Link href="/cart" className="p-2 hover:bg-rose-50 rounded-full"></Link>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">جميع المنتجات ({filtered.length})</h1>
        <div className="bg-white rounded-xl p-4 shadow-sm mb-6 border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="col-span-2 relative">
              <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث..." className="w-full pr-10 pl-3 py-2 border rounded-lg text-sm" />
            </div>
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
              <option value="all">جميع الاقسام</option>
              <option value="perfume">عطور</option>
              <option value="makeup">مكياج</option>
              <option value="skincare">عناية</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
              <option value="default">الترتيب</option>
              <option value="price-low">السعر: الاقل</option>
              <option value="price-high">السعر: الاعلى</option>
              <option value="rating">التقييم</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl"><p className="text-gray-500">لا توجد منتجات</p></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(p => (
              <Link key={p.id} href={`/product/${p.id}`} className="bg-white rounded-2xl overflow-hidden shadow-sm border hover:shadow-xl transition">
                <div className="relative aspect-square bg-gray-100">
                  <img src={p.images[0]} className="w-full h-full object-cover" />
                  {p.salePrice && <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">-{Math.round(((p.price - p.salePrice) / p.price) * 100)}%</span>}
                </div>
                <div className="p-3">
                  <p className="text-xs text-rose-600 font-semibold">{p.brand}</p>
                  <h3 className="font-bold text-sm line-clamp-2">{p.name}</h3>
                  <p className="text-xs text-gray-500 mb-1">{p.vendorName}</p>
                  <div className="flex items-center gap-1 mb-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /><span className="text-xs">{p.rating}</span></div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold">{formatPrice(p.salePrice || p.price)}</span>
                    {p.salePrice && <span className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}