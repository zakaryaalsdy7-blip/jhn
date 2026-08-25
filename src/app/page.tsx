'use client';
import Link from 'next/link';
import { ShoppingBag, Star, Truck, ShieldCheck, Headphones, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db, formatPrice } from '@/lib/store';

export default function Home() {
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  useEffect(() => {
    setSettings(db.getSettings());
    setProducts(db.getProducts().filter(p => p.status === 'approved'));
  }, []);
  const filtered = products.filter(p => p.name.includes(search) || p.brand.includes(search));
  const featured = filtered.slice(0, 4);
  if (!settings) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;

  return (
    <main className="min-h-screen bg-white">
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            {settings.logo ? (
              <img src={settings.logo} alt="شعار" className="h-12 w-12 object-contain" />
            ) : (
              <div className="w-12 h-12 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">ع</div>
            )}
            <div><h1 className="text-xl font-bold">{settings.siteName}</h1><p className="text-xs text-rose-600">{settings.siteNameEn}</p></div>
          </Link>
          <div className="flex-1 max-w-xl relative hidden md:block">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن عطر..." className="w-full pl-4 pr-10 py-2.5 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-rose-500" />
            <Search className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
          <div className="flex items-center gap-3">
            <Link href="/vendor/register" className="hidden md:block text-sm font-medium hover:text-rose-600">انضم كبائع</Link>
            <Link href="/login" className="text-sm font-medium hover:text-rose-600">دخول</Link>
            <Link href="/cart" className="relative p-2 hover:bg-gray-100 rounded-full">
              <ShoppingBag className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{db.getCart().reduce((s, i) => s + i.qty, 0)}</span>
            </Link>
          </div>
        </div>
      </header>
      <section className="relative bg-gradient-to-br from-rose-900 via-rose-800 to-pink-900 text-white py-20">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=1200')] bg-cover bg-center"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <span className="inline-block px-4 py-1 bg-rose-500/30 border border-rose-400/50 rounded-full text-sm mb-4">الوجهة الاولى في اليمن</span>
          <h2 className="text-4xl md:text-6xl font-bold mb-6">اكتشف افخر العطور<br/><span className="text-rose-300">بضمان الاصالة</span></h2>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/products" className="px-8 py-3 bg-white text-rose-900 rounded-full font-bold hover:bg-rose-50">تسوق الان</Link>
            <Link href="/vendor/register" className="px-8 py-3 border-2 border-white rounded-full font-bold hover:bg-white/10">ابدا البيع معنا</Link>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{ icon: ShieldCheck, title: 'اصلي 100%', color: 'from-blue-500 to-blue-600' },
            { icon: Truck, title: 'شحن سريع', color: 'from-green-500 to-green-600' },
            { icon: Star, title: 'تقييمات حقيقية', color: 'from-amber-500 to-amber-600' },
            { icon: Headphones, title: 'دعم 24/7', color: 'from-rose-500 to-rose-600' }].map((f, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border text-center">
              <div className={`w-14 h-14 bg-gradient-to-br ${f.color} rounded-xl flex items-center justify-center mx-auto mb-3`}><f.icon className="w-7 h-7 text-white" /></div>
              <h3 className="font-bold">{f.title}</h3>
            </div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold">الاكثر مبيعاً</h2>
          <Link href="/products" className="text-rose-600 font-medium">عرض الكل</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map(p => (
            <Link key={p.id} href={`/product/${p.id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm border hover:shadow-xl transition">
              <div className="relative aspect-square overflow-hidden bg-gray-100">
                <img src={p.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition" />
                {p.salePrice && <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{Math.round(((p.price - p.salePrice) / p.price) * 100)}%</span>}
              </div>
              <div className="p-3">
                <p className="text-xs text-rose-600 font-semibold">{p.brand}</p>
                <h3 className="font-bold text-sm mb-1 line-clamp-2">{p.name}</h3>
                <div className="flex items-center gap-1 mb-2"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /><span className="text-xs">{p.rating}</span></div>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold">{formatPrice(p.salePrice || p.price)}</span>
                  {p.salePrice && <span className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}