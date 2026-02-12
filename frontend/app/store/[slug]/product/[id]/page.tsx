'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { productsApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/stores/cartStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingPage } from '@/components/ui/Spinner';
import { ArrowRight, ShoppingCart, Plus, Minus, Package, Check } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  store: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
    theme: string;
  };
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const productId = params.id as string;
  const { addItem, items } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productsApi.getById(productId);
        setProduct(response.data);
      } catch (err) {
        toast.error('محصول یافت نشد');
        router.push(`/store/${slug}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId, slug, router]);

  const handleAddToCart = () => {
    if (!product) return;
    
    for (let i = 0; i < quantity; i++) {
      addItem(
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
        },
        slug
      );
    }
    toast.success(`${product.title} به سبد خرید اضافه شد`);
  };

  const isInCart = items.some((item) => item.productId === productId);

  if (loading) return <LoadingPage />;

  if (!product) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header
        className="sticky top-0 z-40 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700"
        style={{ backgroundColor: `${product.store.primaryColor}15` }}
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href={`/store/${slug}`}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowRight className="h-5 w-5" />
            <span>بازگشت به فروشگاه</span>
          </Link>

          <Link href={`/store/${slug}/cart`}>
            <Button variant="outline">
              <ShoppingCart className="h-5 w-5" />
              سبد خرید
            </Button>
          </Link>
        </div>
      </header>

      {/* Product Content */}
      <div className="container mx-auto px-4 py-8">
        <Card className="overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="aspect-square bg-gray-100 dark:bg-gray-700 relative">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Package className="h-24 w-24 text-gray-400" />
                </div>
              )}
            </div>

            {/* Details */}
            <CardContent className="p-6 md:p-8 flex flex-col">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {product.title}
                </h1>

                <p
                  className="text-3xl font-bold mb-6"
                  style={{ color: product.store.primaryColor }}
                >
                  {formatPrice(product.price)}
                </p>

                {product.description && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      توضیحات محصول
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>موجود در انبار ({product.stock} عدد)</span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-4">
                {/* Quantity Selector */}
                <div className="flex items-center gap-4">
                  <span className="text-gray-700 dark:text-gray-300">تعداد:</span>
                  <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                    <button
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <Button
                  className="w-full py-3"
                  style={{ backgroundColor: product.store.primaryColor }}
                  onClick={handleAddToCart}
                  icon={<ShoppingCart className="h-5 w-5" />}
                >
                  افزودن به سبد خرید
                </Button>

                {isInCart && (
                  <Link href={`/store/${slug}/cart`}>
                    <Button variant="outline" className="w-full">
                      مشاهده سبد خرید
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  );
}
