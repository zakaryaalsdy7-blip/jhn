'use client';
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
      <body className={`${tajawal.variable} font-tajawal bg-gray-50`}>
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
}