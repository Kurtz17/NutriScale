import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { getProductImageCandidates } from '@/lib/image';
import { Product } from '@/types/marketplace';
import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

const ProductCard: React.FC<{
  product: Product;
  onAdd: (product: Product) => void;
  priority?: boolean;
}> = ({ product, onAdd, priority = false }) => {
  const candidates = useMemo(
    () => getProductImageCandidates(product.image, product.name),
    [product.image, product.name],
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  const stok = product.stok;
  const outOfStock = stok !== null && stok <= 0;
  const lowStock = stok !== null && stok > 0 && stok <= 5;

  const currentImageUrl = candidates[candidateIndex] || null;

  return (
    <Card className="rounded-3xl border-none shadow-sm flex flex-col gap-4 p-4 bg-white">
      <CardContent className="p-0">
        <div className="flex justify-center relative">
          <div className="bg-gray-50 rounded-2xl w-full h-44 relative flex items-center justify-center overflow-hidden border border-gray-100">
            {currentImageUrl ? (
              <Image
                src={currentImageUrl}
                alt={product.name || 'Produk'}
                fill
                unoptimized
                priority={priority}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                onError={() => {
                  // Coba kandidat ekstensi berikutnya (.jpeg -> .jpg -> .png -> .webp)
                  setCandidateIndex((prev) => prev + 1);
                }}
              />
            ) : (
              <span className="text-6xl transition-transform duration-500 group-hover:scale-110">
                {product.image || '🥗'}
              </span>
            )}
          </div>
          {/* Badge Stok */}
          {stok !== null && (
            <span
              className={`absolute top-2 right-2 text-[10px] font-black px-2.5 py-1 rounded-full ${
                outOfStock
                  ? 'bg-red-100 text-red-600'
                  : lowStock
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
              }`}
            >
              {outOfStock ? 'Habis' : `Stok: ${stok}`}
            </span>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          {product.badges?.aiRecommended && (
            <Badge className="bg-blue-500 text-white hover:bg-blue-600">
              AI Recommended
            </Badge>
          )}
        </div>

        <div className="mt-4">
          <Link href={`/marketplace/${product.id}`}>
            <h3 className="font-bold text-lg">{product.name}</h3>
            <p className="text-gray-500 text-sm">{product.category}</p>
          </Link>
        </div>

        <div className="flex gap-2 flex-wrap mt-4">
          {product.tags.map((tag, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`${
                tag === 'High Sugar'
                  ? 'border-red-500 text-red-500'
                  : 'border-gray-300 text-gray-500'
              }`}
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="bg-green-100/50 rounded-lg p-4 flex justify-between text-sm mt-4">
          <span className="font-medium text-gray-700">
            Calories: {product.calories}
          </span>
          <span className="font-medium text-gray-700">
            Protein: {product.protein}g
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-0 justify-between mt-auto pb-2 items-center">
        <div className="flex flex-col">
          <p className="text-xs text-gray-500 mb-1">Price</p>
          <p className="font-bold text-base leading-none">
            Rp {product.price.toLocaleString()}
          </p>
        </div>
        <Button
          className={`rounded-xl text-white ${
            outOfStock
              ? 'bg-gray-300 cursor-not-allowed hover:bg-gray-300'
              : 'bg-black hover:bg-gray-800'
          }`}
          onClick={() => !outOfStock && onAdd(product)}
          disabled={outOfStock}
        >
          {outOfStock ? 'Habis' : '+ Add'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;

// Removed mockProducts as they are now fetched from the database
