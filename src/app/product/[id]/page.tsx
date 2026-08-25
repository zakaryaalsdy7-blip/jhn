'use client';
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
                  <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square rounded-lg overflow-hidden border-2 ${imgIdx === i ? 'border-rose-500' : 'border-gray-200'}`}>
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
                <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />)}</div>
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
}