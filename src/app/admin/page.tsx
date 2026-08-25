'use client';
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
}