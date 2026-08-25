const fs = require('fs');
const path = require('path');

function w(p, c) {
  const d = path.dirname(p);
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(p, c, 'utf8');
  console.log('OK: ' + p);
}

console.log('بدء انشاء المنصة مع الشعار وصور المنتج...');

// ============================================
// 1. ملفات التكوين (نفسها)
// ============================================

w('package.json', JSON.stringify({
  name: "perfume-marketplace",
  version: "2.1.0",
  private: true,
  scripts: { dev: "next dev", build: "next build", start: "next start" },
  dependencies: {
    "next": "^14.2.0", "react": "^18.3.0", "react-dom": "^18.3.0",
    "lucide-react": "^0.400.0", "clsx": "^2.1.0", "tailwind-merge": "^2.3.0"
  },
  devDependencies: {
    "@types/node": "^20.12.0", "@types/react": "^18.3.0", "@types/react-dom": "^18.3.0",
    "typescript": "^5.4.0", "tailwindcss": "^3.4.0", "postcss": "^8.4.0", "autoprefixer": "^10.4.0"
  }
}, null, 2));

w('tsconfig.json', JSON.stringify({
  compilerOptions: {
    lib: ["dom", "dom.iterable", "esnext"], allowJs: true, skipLibCheck: true, strict: true,
    noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler",
    resolveJsonModule: true, isolatedModules: true, jsx: "preserve", incremental: true,
    plugins: [{ name: "next" }], paths: { "@/*": ["./src/*"] }
  },
  include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  exclude: ["node_modules"]
}, null, 2));

w('tailwind.config.ts', "import type { Config } from 'tailwindcss';\nconst config: Config = {\n  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],\n  theme: { extend: { fontFamily: { tajawal: ['var(--font-tajawal)', 'sans-serif'] } } },\n  plugins: [],\n};\nexport default config;");

w('postcss.config.js', "module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };");

w('next.config.js', "const nextConfig = {\n  images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] },\n};\nmodule.exports = nextConfig;");

w('src/app/globals.css', "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n* { box-sizing: border-box; margin: 0; padding: 0; }\nhtml { scroll-behavior: smooth; direction: rtl; }\nbody { font-family: var(--font-tajawal), sans-serif; background-color: #f9fafb; }\n.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.gradient-text { background: linear-gradient(to right, #e11d48, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }");

// ============================================
// 2. Layout مع عرض الشعار
// ============================================

w('src/app/layout.tsx', `'use client';
import { useEffect, useState } from 'react';
import { Tajawal } from 'next/font/google';
import './globals.css';
const tajawal = Tajawal({ subsets: ['arabic'], variable: '--font-tajawal', weight: ['300','400','500','700','800'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [logo, setLogo] = useState('');
  useEffect(() => {
    try {
      const s = localStorage.getItem('settings');
      if (s) { const d = JSON.parse(s); if (d.logo) setLogo(d.logo); }
    } catch {}
  }, []);
  return (
    <html lang="ar" dir="rtl">
      <body className={\`\${tajawal.variable} font-tajawal bg-gray-50\`}>
        {children}
        <footer className="bg-gray-900 text-gray-400 py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            {logo && <img src={logo} alt="شعار" className="h-12 mx-auto mb-3 object-contain" />}
            <p className="text-sm">2024 منصة العطور والجمال</p>
            <p className="text-sm mt-2">
              <span className="text-rose-500 font-bold">السعدي سوفت</span>
              <span className="text-gray-600"> / </span>
              <span className="text-rose-400">773983986</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}`);

// ============================================
// 3. قاعدة البيانات مع دعم الشعار
// ============================================

w('src/lib/store.ts', `
export interface Product {
  id: string; name: string; brand: string; price: number; salePrice?: number;
  stock: number; images: string[]; category: string; description: string;
  rating: number; reviewsCount: number; vendorId: string; vendorName: string;
  status: string; createdAt: string;
}
export interface Order {
  id: string; customerName: string; customerPhone: string;
  items: Array<{ productId: string; name: string; qty: number; price: number; image: string; vendorId: string }>;
  total: number; status: string; address: string; city: string;
  commission: number; vendorEarnings: number; createdAt: string;
}
export interface Vendor {
  id: string; name: string; email: string; password: string;
  storeName: string; phone: string; isApproved: boolean;
  totalEarnings: number; availableBalance: number; createdAt: string;
}
export interface SiteSettings {
  siteName: string; siteNameEn: string; logo: string;
  phone: string; whatsapp: string; email: string; address: string;
  commissionRate: number;
}

const defaultProducts: Product[] = [
  { id: '1', name: 'عود الملوك الفاخر', brand: 'دار العطور', price: 45000, salePrice: 38000, stock: 15, images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?w=800'], category: 'perfume', description: 'عطر فاخر من العود العربي', rating: 4.8, reviewsCount: 234, vendorId: 'v1', vendorName: 'دار العطور', status: 'approved', createdAt: new Date().toISOString() },
  { id: '2', name: 'ورد طائفي', brand: 'العطور الشرقية', price: 32000, stock: 20, images: ['https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800'], category: 'perfume', description: 'عطر الورد الطائفي', rating: 4.9, reviewsCount: 189, vendorId: 'v1', vendorName: 'دار العطور', status: 'approved', createdAt: new Date().toISOString() },
  { id: '3', name: 'مسك الليل', brand: 'ليالي الشرق', price: 28000, salePrice: 24000, stock: 8, images: ['https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=800'], category: 'perfume', description: 'عطر المسك الرجالي', rating: 4.7, reviewsCount: 156, vendorId: 'v1', vendorName: 'دار العطور', status: 'approved', createdAt: new Date().toISOString() }
];

const defaultVendors: Vendor[] = [
  { id: 'v1', name: 'احمد', email: 'vendor1@test.com', password: '123456', storeName: 'دار العطور', phone: '771111111', isApproved: true, totalEarnings: 45000, availableBalance: 12000, createdAt: new Date().toISOString() },
  { id: 'v2', name: 'فاطمة', email: 'vendor2@test.com', password: '123456', storeName: 'بيوتي لابس', phone: '772222222', isApproved: false, totalEarnings: 0, availableBalance: 0, createdAt: new Date().toISOString() }
];

const defaultOrders: Order[] = [];

const defaultSettings: SiteSettings = {
  siteName: 'منصة العطور والجمال', siteNameEn: 'Perfume & Beauty', logo: '',
  phone: '773983986', whatsapp: '773983986', email: 'info@perfume.ye',
  address: 'صنعاء، اليمن', commissionRate: 15
};

export const db = {
  getProducts: (): Product[] => { try { const d = localStorage.getItem('products'); return d ? JSON.parse(d) : defaultProducts; } catch { return defaultProducts; } },
  saveProducts: (p: Product[]) => { localStorage.setItem('products', JSON.stringify(p)); window.dispatchEvent(new Event('storage')); },
  getVendors: (): Vendor[] => { try { const d = localStorage.getItem('vendors'); return d ? JSON.parse(d) : defaultVendors; } catch { return defaultVendors; } },
  saveVendors: (v: Vendor[]) => { localStorage.setItem('vendors', JSON.stringify(v)); window.dispatchEvent(new Event('storage')); },
  getOrders: (): Order[] => { try { const d = localStorage.getItem('orders'); return d ? JSON.parse(d) : defaultOrders; } catch { return defaultOrders; } },
  saveOrders: (o: Order[]) => { localStorage.setItem('orders', JSON.stringify(o)); window.dispatchEvent(new Event('storage')); },
  getSettings: (): SiteSettings => { try { const d = localStorage.getItem('settings'); return d ? JSON.parse(d) : defaultSettings; } catch { return defaultSettings; } },
  saveSettings: (s: SiteSettings) => { localStorage.setItem('settings', JSON.stringify(s)); window.dispatchEvent(new Event('storage')); },
  getCart: (): any[] => { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; } },
  saveCart: (c: any[]) => { localStorage.setItem('cart', JSON.stringify(c)); },
  login: (email: string, password: string): { role: string; data: any } | null => {
    if (email === 'admin@perfume.ye' && password === 'admin123') return { role: 'admin', data: { name: 'المدير' } };
    const v = db.getVendors().find(x => x.email === email && x.password === password);
    if (v) return { role: 'vendor', data: v };
    return null;
  }
};

// دالة تحويل الصورة إلى Base64
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
}

export function formatPrice(p: number): string { return p.toLocaleString('ar-YE') + ' ر.ي'; }
`);

// ============================================
// 4. الصفحة الرئيسية مع عرض الشعار
// ============================================

w('src/app/page.tsx', `'use client';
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
              <div className={\`w-14 h-14 bg-gradient-to-br \${f.color} rounded-xl flex items-center justify-center mx-auto mb-3\`}><f.icon className="w-7 h-7 text-white" /></div>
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
            <Link key={p.id} href={\`/product/\${p.id}\`} className="group bg-white rounded-2xl overflow-hidden shadow-sm border hover:shadow-xl transition">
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
}`);

// ============================================
// 5. صفحة المنتجات
// ============================================

w('src/app/products/page.tsx', `'use client';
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
              <Link key={p.id} href={\`/product/\${p.id}\`} className="bg-white rounded-2xl overflow-hidden shadow-sm border hover:shadow-xl transition">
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
}`);

// ============================================
// 6. صفحة تفاصيل المنتج
// ============================================

w('src/app/product/[id]/page.tsx', `'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Star, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { db, formatPrice } from '@/lib/store';
export default function ProductPage() {
  const params = useParams();
  const [product, setProduct] = useState<any>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  useEffect(() => { const p = db.getProducts().find(x => x.id === params.id); if (p) setProduct(p); }, [params.id]);
  if (!product) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  const addToCart = () => {
    const cart = db.getCart();
    const existing = cart.find(i => i.productId === product.id);
    if (existing) existing.qty += qty;
    else cart.push({ productId: product.id, name: product.name, price: product.salePrice || product.price, qty, image: product.images[0], vendorId: product.vendorId });
    db.saveCart(cart);
    alert('تمت الاضافة للسلة');
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">ع</div>
            <span className="text-xl font-bold">منصة العطور</span>
          </Link>
          <Link href="/cart" className="p-2">🛒</Link>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="relative aspect-square bg-white rounded-2xl overflow-hidden shadow-sm border">
              <img src={product.images[imgIdx]} className="w-full h-full object-cover" />
              {product.images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((imgIdx - 1 + product.images.length) % product.images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full shadow"><ChevronRight className="w-5 h-5" /></button>
                  <button onClick={() => setImgIdx((imgIdx + 1) % product.images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full shadow"><ChevronLeft className="w-5 h-5" /></button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={\`aspect-square rounded-lg overflow-hidden border-2 \${imgIdx === i ? 'border-rose-500' : 'border-gray-200'}\`}>
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-rose-600 font-medium mb-2">{product.brand}</p>
              <h1 className="text-2xl md:text-4xl font-bold mb-2">{product.name}</h1>
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} className={\`w-4 h-4 \${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}\`} />)}</div>
                <span className="text-sm text-gray-600">({product.reviewsCount} تقييم)</span>
              </div>
            </div>
            <p className="text-gray-700 leading-relaxed">{product.description}</p>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl md:text-4xl font-bold text-rose-600">{formatPrice(product.salePrice || product.price)}</span>
              {product.salePrice && <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>}
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold">الكمية:</span>
              <div className="flex items-center border-2 border-rose-200 rounded-full">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 hover:bg-rose-50">−</button>
                <span className="px-4 font-semibold">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="px-4 py-2 hover:bg-rose-50">+</button>
              </div>
            </div>
            <button onClick={addToCart} className="w-full py-4 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-xl">
              <ShoppingBag className="w-5 h-5" />اضف للسلة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}`);

// ============================================
// 7. السلة و Checkout
// ============================================

w('src/app/cart/page.tsx', `'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { db, formatPrice } from '@/lib/store';
export default function CartPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { setItems(db.getCart()); }, []);
  const updateQty = (id: string, qty: number) => {
    const updated = items.map(i => i.productId === id ? { ...i, qty } : i).filter(i => i.qty > 0);
    setItems(updated); db.saveCart(updated);
  };
  const removeItem = (id: string) => {
    const updated = items.filter(i => i.productId !== id);
    setItems(updated); db.saveCart(updated);
  };
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">سلتك فارغة</h2>
          <Link href="/products" className="inline-block px-8 py-3 bg-rose-600 text-white rounded-full mt-4">تسوق الان</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">سلة المشتريات</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={item.productId} className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border">
                <img src={item.image} className="w-24 h-24 object-cover rounded-xl" />
                <div className="flex-1">
                  <h3 className="font-bold">{item.name}</h3>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border rounded-full">
                      <button onClick={() => updateQty(item.productId, item.qty - 1)} className="p-2"><Minus className="w-4 h-4" /></button>
                      <span className="px-3 font-semibold">{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, item.qty + 1)} className="p-2"><Plus className="w-4 h-4" /></button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-rose-600">{formatPrice(item.price * item.qty)}</span>
                      <button onClick={() => removeItem(item.productId)} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border h-fit">
            <h3 className="text-xl font-bold mb-4">ملخص الطلب</h3>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between"><span>المجموع</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between"><span>الشحن</span><span className="text-green-600">مجاني</span></div>
            </div>
            <div className="border-t pt-4 mb-4"><div className="flex justify-between text-xl font-bold"><span>الاجمالي</span><span className="text-rose-600">{formatPrice(total)}</span></div></div>
            <Link href="/checkout" className="block w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold text-center flex items-center justify-center gap-2">
              اتمام الشراء <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}`);

w('src/app/checkout/page.tsx', `'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice } from '@/lib/store';
import { CheckCircle } from 'lucide-react';
export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '' });
  useEffect(() => {
    const cart = db.getCart();
    if (cart.length === 0) router.push('/cart');
    else setItems(cart);
  }, [router]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const commission = total * 0.15;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder = {
      id: 'ORD-' + Date.now().toString().slice(-6),
      customerName: form.name, customerPhone: form.phone,
      items: items.map(i => ({ productId: i.productId, name: i.name, qty: i.qty, price: i.price, image: i.image, vendorId: i.vendorId })),
      total, status: 'pending', address: form.address, city: form.city,
      commission, vendorEarnings: total - commission, createdAt: new Date().toISOString()
    };
    const orders = db.getOrders();
    orders.unshift(newOrder);
    db.saveOrders(orders);
    db.saveCart([]);
    setOrderId(newOrder.id);
    setDone(true);
  };
  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-lg text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-12 h-12 text-green-600" /></div>
          <h1 className="text-2xl font-bold mb-2">تم الطلب بنجاح!</h1>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="text-sm text-gray-600">رقم الطلب</div>
            <div className="text-xl font-bold text-rose-600">#{orderId}</div>
          </div>
          <Link href="/" className="block w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold">العودة للرئيسية</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">اتمام الطلب</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border">
                <h2 className="text-xl font-bold mb-4">البيانات الشخصية</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium mb-2">الاسم الكامل *</label><input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">رقم الجوال *</label><input type="tel" required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">المدينة *</label><input type="text" required value={form.city} onChange={(e) => setForm({...form, city: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-sm font-medium mb-2">العنوان *</label><input type="text" required value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full font-bold hover:shadow-xl">تاكيد الطلب</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}`);

// ============================================
// 8. تسجيل البائع والدخول
// ============================================

w('src/app/vendor/register/page.tsx', `'use client';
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
}`);

w('src/app/login/page.tsx', `'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/store';
import { Lock, User, AlertCircle } from 'lucide-react';
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = db.login(email, password);
    if (result) {
      localStorage.setItem('currentUser', JSON.stringify(result));
      if (result.role === 'admin') router.push('/admin');
      else if (result.role === 'vendor') router.push('/vendor/dashboard');
      else router.push('/');
    } else setError('البريد او كلمة المرور غير صحيحة');
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold">ع</div>
          <h1 className="text-3xl font-bold gradient-text mb-2">تسجيل الدخول</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2"><AlertCircle className="w-5 h-5" /><span className="text-sm">{error}</span></div>}
          <div>
            <label className="block text-sm font-medium mb-2">البريد</label>
            <div className="relative">
              <User className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pr-10 pl-4 py-3 bg-gray-50 border rounded-xl" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pr-10 pl-4 py-3 bg-gray-50 border rounded-xl" />
            </div>
          </div>
          <button type="submit" className="w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-xl">دخول</button>
          <div className="text-center space-y-2 text-sm">
            <Link href="/vendor/register" className="block text-rose-600 font-medium">انضم كبائع جديد</Link>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-xs text-amber-800"><b>المدير:</b> admin@perfume.ye / admin123</p>
              <p className="text-xs text-amber-800 mt-1"><b>بائع:</b> vendor1@test.com / 123456</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}`);

// ============================================
// 9. لوحة تحكم البائع مع رفع الصور
// ============================================

w('src/app/vendor/dashboard/page.tsx', `'use client';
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
}`);

// صفحة منتجات البائع مع رفع الصور
w('src/app/vendor/dashboard/products/page.tsx', `'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice, fileToBase64 } from '@/lib/store';
import { Plus, Trash2, Upload, X } from 'lucide-react';
export default function VendorProductsPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: 0, stock: 0, category: 'perfume', brand: '', image: '' });
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'vendor') { router.push('/login'); return; }
    const v = db.getVendors().find(v => v.email === user.data.email);
    if (v) {
      setVendor(v);
      setProducts(db.getProducts().filter(p => p.vendorId === v.id));
    }
  }, [router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      setForm({...form, image: base64});
      setImagePreview(base64);
    } catch (err) {
      alert('خطأ في رفع الصورة');
    }
    setUploading(false);
  };

  const addProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor) return;
    if (!form.image && !confirm('لم تضف صورة للمنتج. هل تريد المتابعة بصورة افتراضية؟')) return;
    const newProduct = {
      id: 'p' + Date.now(), vendorId: vendor.id, vendorName: vendor.storeName,
      name: form.name, description: form.description, price: Number(form.price),
      stock: Number(form.stock), images: [form.image || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400'],
      category: form.category, brand: form.brand, status: 'pending',
      rating: 0, reviewsCount: 0, createdAt: new Date().toISOString()
    };
    const all = db.getProducts();
    all.push(newProduct);
    db.saveProducts(all);
    setProducts(db.getProducts().filter(p => p.vendorId === vendor.id));
    setShowForm(false);
    setForm({ name: '', description: '', price: 0, stock: 0, category: 'perfume', brand: '', image: '' });
    setImagePreview('');
    alert('تم اضافة المنتج! بانتظار موافقة الإدارة');
  };

  const deleteProduct = (id: string) => {
    if (!confirm('حذف المنتج؟')) return;
    const all = db.getProducts().filter(p => p.id !== id);
    db.saveProducts(all);
    setProducts(db.getProducts().filter(p => p.vendorId === vendor?.id));
  };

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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">منتجاتي ({products.length})</h1>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg">
            <Plus className="w-4 h-4" />اضافة منتج
          </button>
        </div>
        {showForm && (
          <div className="bg-white rounded-xl p-6 shadow-sm border mb-6">
            <h2 className="text-xl font-bold mb-4">اضافة منتج جديد</h2>
            <form onSubmit={addProduct} className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-2">الاسم *</label><input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">الماركة *</label><input type="text" required value={form.brand} onChange={(e) => setForm({...form, brand: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">السعر *</label><input type="number" required value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">المخزون *</label><input type="number" required value={form.stock} onChange={(e) => setForm({...form, stock: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">القسم</label>
                <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full px-4 py-2 border rounded-lg">
                  <option value="perfume">عطور</option><option value="makeup">مكياج</option><option value="skincare">عناية</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">صورة المنتج</label>
                <div className="flex gap-4 items-start">
                  <label className="flex-1 flex flex-col items-center justify-center px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">{uploading ? 'جاري الرفع...' : 'اضغط لرفع صورة من جهازك'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                  {imagePreview && (
                    <div className="relative">
                      <img src={imagePreview} className="w-32 h-32 object-cover rounded-lg border" />
                      <button type="button" onClick={() => { setForm({...form, image: ''}); setImagePreview(''); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">أو أدخل رابط الصورة:</p>
                <input type="url" value={form.image.startsWith('data:') ? '' : form.image} onChange={(e) => { setForm({...form, image: e.target.value}); setImagePreview(e.target.value); }} className="w-full px-4 py-2 border rounded-lg mt-2" placeholder="https://..." />
              </div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">الوصف *</label><textarea required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={3} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div className="md:col-span-2 flex gap-3">
                <button type="submit" className="px-6 py-2 bg-rose-600 text-white rounded-lg font-medium">حفظ</button>
                <button type="button" onClick={() => { setShowForm(false); setForm({ name: '', description: '', price: 0, stock: 0, category: 'perfume', brand: '', image: '' }); setImagePreview(''); }} className="px-6 py-2 bg-gray-200 rounded-lg">الغاء</button>
              </div>
            </form>
          </div>
        )}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold">المنتج</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">القسم</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">السعر</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold hidden md:table-cell">الحالة</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold">اجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><img src={p.images[0]} className="w-12 h-12 object-cover rounded-lg" /><span className="font-medium">{p.name}</span></div></td>
                    <td className="px-6 py-4 hidden md:table-cell">{p.category === 'perfume' ? 'عطور' : p.category === 'makeup' ? 'مكياج' : 'عناية'}</td>
                    <td className="px-6 py-4 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className={\`px-3 py-1 rounded-full text-xs font-medium \${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}\`}>
                        {p.status === 'approved' ? 'معتمد' : p.status === 'pending' ? 'بانتظار' : 'مرفوض'}
                      </span>
                    </td>
                    <td className="px-6 py-4"><button onClick={() => deleteProduct(p.id)} className="p-2 hover:bg-red-50 rounded text-red-600"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}`);

w('src/app/vendor/dashboard/orders/page.tsx', `'use client';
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
                    <td className="px-6 py-4"><span className={\`px-3 py-1 rounded-full text-xs font-medium \${statusColors[o.status]}\`}>{statusLabels[o.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}`);

w('src/app/vendor/dashboard/earnings/page.tsx', `'use client';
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
}`);

// ============================================
// 10. لوحة الإدارة مع رفع الصور والشعار
// ============================================

w('src/app/admin/page.tsx', `'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, formatPrice, fileToBase64 } from '@/lib/store';
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, LogOut, AlertCircle, CheckCircle, XCircle, Plus, Upload, X } from 'lucide-react';
export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>({});
  const [pendingProducts, setPendingProducts] = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', brand: '', price: 0, stock: 0, category: 'perfume', description: '', image: '' });
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    const products = db.getProducts();
    const orders = db.getOrders();
    const vendors = db.getVendors();
    setStats({
      totalRevenue: orders.reduce((s, o) => s + o.total, 0),
      totalCommission: orders.reduce((s, o) => s + o.commission, 0),
      totalProducts: products.length,
      totalVendors: vendors.length,
      totalOrders: orders.length
    });
    setPendingProducts(products.filter(p => p.status === 'pending'));
    setPendingVendors(vendors.filter(v => !v.isApproved));
  }, [router]);
  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      setProductForm({...productForm, image: base64});
      setImagePreview(base64);
    } catch (err) {
      alert('خطأ في رفع الصورة');
    }
    setUploading(false);
  };
  
  const approveProduct = (id: string) => {
    const products = db.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) { products[idx].status = 'approved'; db.saveProducts(products); setPendingProducts(db.getProducts().filter(p => p.status === 'pending')); }
  };
  
  const rejectProduct = (id: string) => {
    const products = db.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) { products[idx].status = 'rejected'; db.saveProducts(products); setPendingProducts(db.getProducts().filter(p => p.status === 'pending')); }
  };
  
  const approveVendor = (id: string) => {
    const vendors = db.getVendors();
    const idx = vendors.findIndex(v => v.id === id);
    if (idx !== -1) { vendors[idx].isApproved = true; db.saveVendors(vendors); setPendingVendors(db.getVendors().filter(v => !v.isApproved)); }
  };
  
  const addProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.image && !confirm('لم تضف صورة للمنتج. هل تريد المتابعة بصورة افتراضية؟')) return;
    const newProduct = {
      id: 'p' + Date.now(),
      vendorId: 'admin',
      vendorName: 'الإدارة',
      name: productForm.name,
      brand: productForm.brand,
      price: Number(productForm.price),
      stock: Number(productForm.stock),
      images: [productForm.image || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400'],
      category: productForm.category,
      description: productForm.description,
      status: 'approved',
      rating: 0,
      reviewsCount: 0,
      createdAt: new Date().toISOString()
    };
    const products = db.getProducts();
    products.push(newProduct);
    db.saveProducts(products);
    setShowProductForm(false);
    setProductForm({ name: '', brand: '', price: 0, stock: 0, category: 'perfume', description: '', image: '' });
    setImagePreview('');
    setStats({...stats, totalProducts: stats.totalProducts + 1});
    alert('تم إضافة المنتج بنجاح!');
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">ع</div>
            <div><h1 className="font-bold">لوحة الادارة</h1><p className="text-xs text-gray-500">منصة العطور</p></div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-sm hover:text-rose-600">الموقع</Link>
            <Link href="/admin/settings" className="text-sm hover:text-rose-600">الإعدادات</Link>
            <button onClick={() => { localStorage.removeItem('currentUser'); router.push('/login'); }} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg">
              <LogOut className="w-4 h-4" /><span className="text-sm">خروج</span>
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border"><DollarSign className="w-8 h-8 text-green-500 mb-2" /><p className="text-sm text-gray-600">الايرادات</p><p className="text-2xl font-bold">{formatPrice(stats.totalRevenue || 0)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><TrendingUp className="w-8 h-8 text-rose-500 mb-2" /><p className="text-sm text-gray-600">عمولة المنصة</p><p className="text-2xl font-bold">{formatPrice(stats.totalCommission || 0)}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><Package className="w-8 h-8 text-blue-500 mb-2" /><p className="text-sm text-gray-600">المنتجات</p><p className="text-2xl font-bold">{stats.totalProducts || 0}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><Users className="w-8 h-8 text-purple-500 mb-2" /><p className="text-sm text-gray-600">البائعون</p><p className="text-2xl font-bold">{stats.totalVendors || 0}</p></div>
          <div className="bg-white rounded-xl p-6 shadow-sm border"><ShoppingCart className="w-8 h-8 text-amber-500 mb-2" /><p className="text-sm text-gray-600">الطلبات</p><p className="text-2xl font-bold">{stats.totalOrders || 0}</p></div>
        </div>
        
        {/* إضافة منتج من الإدارة مع رفع الصور */}
        <div className="bg-white rounded-xl p-6 shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">إضافة منتج جديد</h2>
            <button onClick={() => setShowProductForm(!showProductForm)} className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg">
              <Plus className="w-4 h-4" />{showProductForm ? 'إلغاء' : 'إضافة منتج'}
            </button>
          </div>
          {showProductForm && (
            <form onSubmit={addProduct} className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-2">اسم المنتج</label><input type="text" required value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">الماركة</label><input type="text" required value={productForm.brand} onChange={(e) => setProductForm({...productForm, brand: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">السعر</label><input type="number" required value={productForm.price} onChange={(e) => setProductForm({...productForm, price: Number(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">المخزون</label><input type="number" required value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: Number(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">القسم</label>
                <select value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})} className="w-full px-4 py-2 border rounded-lg">
                  <option value="perfume">عطور</option><option value="makeup">مكياج</option><option value="skincare">عناية</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium mb-2">صورة المنتج</label>
                <div className="flex gap-4 items-start">
                  <label className="flex-1 flex flex-col items-center justify-center px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-rose-500 hover:bg-rose-50 transition">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">{uploading ? 'جاري الرفع...' : 'اضغط لرفع صورة من جهازك'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                  {imagePreview && (
                    <div className="relative">
                      <img src={imagePreview} className="w-32 h-32 object-cover rounded-lg border" />
                      <button type="button" onClick={() => { setProductForm({...productForm, image: ''}); setImagePreview(''); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">أو أدخل رابط الصورة:</p>
                <input type="url" value={productForm.image.startsWith('data:') ? '' : productForm.image} onChange={(e) => { setProductForm({...productForm, image: e.target.value}); setImagePreview(e.target.value); }} className="w-full px-4 py-2 border rounded-lg mt-2" placeholder="https://..." />
              </div>
              <div className="md:col-span-3"><label className="block text-sm font-medium mb-2">الوصف</label><textarea required value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} rows={3} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div className="md:col-span-3"><button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium">حفظ المنتج</button></div>
            </form>
          )}
        </div>
        
        {pendingVendors.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm border mb-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold">بائعون بانتظار الموافقة ({pendingVendors.length})</h2>
            </div>
            <div className="space-y-3">
              {pendingVendors.map(v => (
                <div key={v.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{v.storeName}</p>
                    <p className="text-sm text-gray-600">{v.name} - {v.email} - {v.phone}</p>
                  </div>
                  <button onClick={() => approveVendor(v.id)} className="flex items-center gap-1 px-4 py-2 bg-green-500 text-white rounded-lg text-sm">
                    <CheckCircle className="w-4 h-4" />قبول
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {pendingProducts.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm border mb-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold">منتجات بانتظار الموافقة ({pendingProducts.length})</h2>
            </div>
            <div className="space-y-3">
              {pendingProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img src={p.images[0]} className="w-12 h-12 object-cover rounded-lg" />
                    <div><p className="font-medium">{p.name}</p><p className="text-sm text-gray-600">{p.vendorName} - {formatPrice(p.price)}</p></div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => approveProduct(p.id)} className="flex items-center gap-1 px-4 py-2 bg-green-500 text-white rounded-lg text-sm"><CheckCircle className="w-4 h-4" />قبول</button>
                    <button onClick={() => rejectProduct(p.id)} className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded-lg text-sm"><XCircle className="w-4 h-4" />رفض</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="grid md:grid-cols-4 gap-4">
          <Link href="/admin/vendors" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><Users className="w-10 h-10 text-purple-600 mb-3" /><h3 className="font-bold">البائعون</h3><p className="text-sm text-gray-600">ادارة البائعين</p></Link>
          <Link href="/admin/products" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><Package className="w-10 h-10 text-blue-600 mb-3" /><h3 className="font-bold">المنتجات</h3><p className="text-sm text-gray-600">كل المنتجات</p></Link>
          <Link href="/admin/orders" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><ShoppingCart className="w-10 h-10 text-green-600 mb-3" /><h3 className="font-bold">الطلبات</h3><p className="text-sm text-gray-600">ادارة الطلبات</p></Link>
          <Link href="/admin/commissions" className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg"><DollarSign className="w-10 h-10 text-rose-600 mb-3" /><h3 className="font-bold">العمولات</h3><p className="text-sm text-gray-600">التقارير المالية</p></Link>
        </div>
      </div>
    </div>
  );
}`);

w('src/app/admin/layout.tsx', "export default function AdminLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }");

// ============================================
// 11. صفحة الإعدادات مع رفع الشعار
// ============================================

w('src/app/admin/settings/page.tsx', `'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, fileToBase64 } from '@/lib/store';
import { Save, Upload, X, Image } from 'lucide-react';
export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    const s = db.getSettings();
    setSettings(s);
    if (s.logo) setLogoPreview(s.logo);
  }, [router]);
  
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('حجم الصورة يجب أن يكون أقل من 2 ميجابايت');
      return;
    }
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      setSettings({...settings, logo: base64});
      setLogoPreview(base64);
    } catch (err) {
      alert('خطأ في رفع الشعار');
    }
    setUploading(false);
  };
  
  const handleSave = () => {
    if (!settings) return;
    db.saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    alert('✅ تم حفظ الإعدادات بنجاح! سيتم تطبيق الشعار في جميع أنحاء الموقع.');
  };
  
  if (!settings) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin" className="font-bold">← العودة</Link>
          <h1 className="text-xl font-bold">إعدادات الموقع</h1>
        </div>
      </header>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border space-y-6">
          {saved && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">✅ تم الحفظ بنجاح!</div>}
          
          {/* قسم الشعار */}
          <div>
            <h2 className="text-lg font-bold mb-4">️ شعار الموقع</h2>
            <div className="flex gap-6 items-start flex-wrap">
              <div className="flex-shrink-0">
                {logoPreview ? (
                  <div className="relative">
                    <img src={logoPreview} alt="الشعار" className="w-40 h-40 object-contain border-2 border-dashed border-gray-300 rounded-xl p-2 bg-gray-50" />
                    <button onClick={() => { setSettings({...settings, logo: ''}); setLogoPreview(''); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="w-40 h-40 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <Image className="w-12 h-12 text-gray-400 mx-auto" />
                      <p className="text-xs text-gray-500 mt-2">لا يوجد شعار</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-3 min-w-0">
                <div>
                  <label className="block text-sm font-medium mb-2">📤 رفع الشعار من جهازك</label>
                  <label className="flex items-center gap-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-lg cursor-pointer hover:bg-blue-100 border-2 border-dashed border-blue-200">
                    <Upload className="w-5 h-5" />
                    <span>{uploading ? 'جاري الرفع...' : 'اختر صورة الشعار'}</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" disabled={uploading} />
                  </label>
                  <p className="text-xs text-gray-500 mt-2">💡 يُنصح بصورة مربعة (512x512) بصيغة PNG أو JPG، الحد الأقصى 2 ميجابايت</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">🔗 أو أدخل رابط الشعار</label>
                  <input type="url" value={settings.logo.startsWith('data:') ? '' : settings.logo} onChange={(e) => { setSettings({...settings, logo: e.target.value}); setLogoPreview(e.target.value); }} className="w-full px-4 py-2 border rounded-lg" placeholder="https://example.com/logo.png" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-6">
            <h2 className="text-lg font-bold mb-4">📋 معلومات الموقع</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-2">اسم الموقع (عربي)</label><input type="text" value={settings.siteName} onChange={(e) => setSettings({...settings, siteName: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">اسم الموقع (إنجليزي)</label><input type="text" value={settings.siteNameEn} onChange={(e) => setSettings({...settings, siteNameEn: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            </div>
          </div>
          
          <div className="border-t pt-6">
            <h2 className="text-lg font-bold mb-4">📞 معلومات التواصل</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-2">رقم الهاتف</label><input type="tel" value={settings.phone} onChange={(e) => setSettings({...settings, phone: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">رقم الواتساب</label><input type="tel" value={settings.whatsapp} onChange={(e) => setSettings({...settings, whatsapp: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">البريد الإلكتروني</label><input type="email" value={settings.email} onChange={(e) => setSettings({...settings, email: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">العنوان</label><input type="text" value={settings.address} onChange={(e) => setSettings({...settings, address: e.target.value})} className="w-full px-4 py-2 border rounded-lg" /></div>
            </div>
          </div>
          
          <div className="border-t pt-6">
            <h2 className="text-lg font-bold mb-4">💰 إعدادات العمولات</h2>
            <div>
              <label className="block text-sm font-medium mb-2">نسبة عمولة المنصة (%)</label>
              <input type="number" value={settings.commissionRate} onChange={(e) => setSettings({...settings, commissionRate: Number(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" />
              <p className="text-xs text-gray-500 mt-1">هذه النسبة سيتم خصمها من كل عملية بيع</p>
            </div>
          </div>
          
          <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-lg font-bold hover:shadow-xl">
            <Save className="w-5 h-5" />حفظ الإعدادات
          </button>
        </div>
      </div>
    </div>
  );
}`);

// ============================================
// 12. باقي صفحات الإدارة
// ============================================

w('src/app/admin/vendors/page.tsx', `'use client';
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
                    <td className="px-6 py-4"><span className={\`px-3 py-1 rounded-full text-xs font-medium \${v.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}\`}>{v.isApproved ? 'معتمد' : 'بانتظار'}</span></td>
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
}`);

w('src/app/admin/products/page.tsx', `'use client';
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
                      <span className={\`px-3 py-1 rounded-full text-xs font-medium \${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}\`}>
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
}`);

w('src/app/admin/orders/page.tsx', `'use client';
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
                      <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className={\`px-3 py-1 rounded-full text-xs font-medium \${statusColors[o.status]}\`}>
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
}`);

w('src/app/admin/commissions/page.tsx', `'use client';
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
}`);

console.log('');
console.log('=================================');
console.log('تم انشاء المنصة مع الشعار وصور المنتج!');
console.log('=================================');
console.log('');
console.log('الخطوات:');
console.log('1. npm install');
console.log('2. npm run dev');
console.log('');
console.log('الروابط:');
console.log('  الرئيسية: http://localhost:3000');
console.log('  لوحة الادارة: http://localhost:3000/admin');
console.log('  الاعدادات (الشعار): http://localhost:3000/admin/settings');
console.log('');
console.log('بيانات الدخول:');
console.log('  المدير: admin@perfume.ye / admin123');
console.log('  البائع: vendor1@test.com / 123456');
console.log('');
console.log('الميزات الجديدة:');
console.log('  ✅ رفع شعار الموقع من الجهاز في الإعدادات');
console.log('  ✅ رفع صور المنتج من الجهاز (وليس فقط رابط)');
console.log('  ✅ عرض الشعار في الهيدر والفوتر');
console.log('  ✅ معاينة الصورة قبل الحفظ');
console.log('  ✅ إمكانية حذف الصورة المرفوعة');