'use client';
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
              <div><label className="block text-sm font-medium mb-2">السعر *</label><input type="number" required value={form.price} onChange={(e) => setForm({...form, price: Number(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-2">المخزون *</label><input type="number" required value={form.stock} onChange={(e) => setForm({...form, stock: Number(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" /></div>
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
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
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
}