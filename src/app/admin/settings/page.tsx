'use client';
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
}