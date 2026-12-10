'use client';

import { Product } from '@/types/marketplace';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/products');
        if (!res.ok) {
          throw new Error('Gagal memuat produk');
        }
        const data: Product[] = await res.json();
        const found = data.find((p) => p.id === id);
        setProduct(found ?? null);
      } catch {
        setError('Gagal memuat produk');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (isLoading) {
    return <p className="p-8">Memuat produk...</p>;
  }

  if (error) {
    return <p className="p-8">{error}</p>;
  }

  if (!product) {
    return <p className="p-8">Produk tidak ditemukan</p>;
  }

  return (
    <div className="min-h-screen bg-[#E6EFE3] p-8">
      <Link href="/marketplace" className="text-sm underline">
        ← Kembali ke Marketplace
      </Link>
      <h1 className="text-3xl font-black mt-4">{product.name}</h1>
      <p className="text-gray-500">{product.category}</p>
      <p className="mt-4">Harga: Rp {product.price.toLocaleString('id-ID')}</p>
      <p>Kalori: {product.calories} kkal</p>
      <p>Protein: {product.protein} g</p>
      <p>Lemak: {product.fat} g</p>
      <p>Stok: {product.stok ?? '-'}</p>
    </div>
  );
}
