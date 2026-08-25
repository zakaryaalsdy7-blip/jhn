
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
