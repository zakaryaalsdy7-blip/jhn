'use client';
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
}