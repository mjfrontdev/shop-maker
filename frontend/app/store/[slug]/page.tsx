'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { storesApi, productsApi, bannersApi, faqsApi, analyticsApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/stores/cartStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingPage } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { BannerSlider } from '@/components/store/BannerSlider';
import { FAQSection } from '@/components/store/FAQSection';
import { ShoppingCart, Package, Plus, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

interface Store {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  primaryColor: string;
  theme: string;
}

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  isActive: boolean;
}

interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export default function StorePage() {
  const params = useParams();
  const slug = params.slug as string;
  const { theme, setTheme } = useTheme();
  const { addItem, getItemsCount, storeSlug } = useCartStore();

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storeRes, productsRes, bannersRes, faqsRes] = await Promise.all([
          storesApi.getBySlug(slug),
          productsApi.getByStore(slug),
          bannersApi.getPublic(slug),
          faqsApi.getByStoreId('').catch(() => ({ data: [] })), // Will be fetched after we have store id
        ]);
        setStore(storeRes.data);
        setProducts(productsRes.data);
        setBanners(bannersRes.data);
        
        // Fetch FAQs with store id
        if (storeRes.data.id) {
          try {
            const faqsResponse = await faqsApi.getByStoreId(storeRes.data.id, true);
            setFaqs(faqsResponse.data);
          } catch (e) {
            // FAQs are optional
          }
        }
        
        // Apply store theme
        if (storeRes.data.theme) {
          setTheme(storeRes.data.theme as 'light' | 'dark');
        }

        // Track page view
        try {
          await analyticsApi.track({ storeSlug: slug, path: '/' });
        } catch (e) {
          // Analytics tracking is optional
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'فروشگاه یافت نشد');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, setTheme]);

  const handleAddToCart = (product: Product) => {
    addItem(
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
      },
      slug
    );
    toast.success(`${product.title} به سبد خرید اضافه شد`);
  };

  if (loading) return <LoadingPage />;

  if (error || !store) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          icon={Package}
          title="فروشگاه یافت نشد"
          description={error || 'این فروشگاه وجود ندارد یا غیرفعال شده است'}
          action={{ label: 'بازگشت به خانه', onClick: () => window.location.href = '/' }}
        />
      </div>
    );
  }

  const cartCount = storeSlug === slug ? getItemsCount() : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header 
        className="sticky top-0 z-40 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700"
        style={{ backgroundColor: `${store.primaryColor}15` }}
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <Image
                src={store.logo}
                alt={store.name}
                width={40}
                height={40}
                className="rounded-lg"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: store.primaryColor }}
              >
                {store.name.charAt(0)}
              </div>
            )}
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              {store.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Link href={`/store/${slug}/cart`}>
              <Button variant="outline" className="relative">
                <ShoppingCart className="h-5 w-5" />
                سبد خرید
                {cartCount > 0 && (
                  <span
                    className="absolute -top-2 -left-2 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center"
                    style={{ backgroundColor: store.primaryColor }}
                  >
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Banner Slider */}
      {banners.length > 0 && (
        <div className="container mx-auto px-4 py-6">
          <BannerSlider banners={banners} primaryColor={store.primaryColor} />
        </div>
      )}

      {/* Store Info */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {store.name}
          </h1>
          {store.description && (
            <p className="text-gray-600 dark:text-gray-400">{store.description}</p>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          محصولات ({products.length})
        </h2>

        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="محصولی موجود نیست"
            description="در حال حاضر محصولی در این فروشگاه موجود نیست"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <Card key={product.id} hover className="overflow-hidden">
                <Link href={`/store/${slug}/product/${product.id}`}>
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
                        <Package className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-4">
                  <Link href={`/store/${slug}/product/${product.id}`}>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-primary-600 transition-colors">
                      {product.title}
                    </h3>
                  </Link>
                  <p className="text-lg font-bold mb-4" style={{ color: store.primaryColor }}>
                    {formatPrice(product.price)}
                  </p>
                  <Button
                    className="w-full"
                    style={{ backgroundColor: store.primaryColor }}
                    onClick={() => handleAddToCart(product)}
                    icon={<Plus className="h-4 w-4" />}
                  >
                    افزودن به سبد
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <div className="container mx-auto px-4">
          <FAQSection faqs={faqs} primaryColor={store.primaryColor} />
        </div>
      )}

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
        <div className="container mx-auto text-center text-sm text-gray-600 dark:text-gray-400">
          <p>فروشگاه {store.name} | قدرت گرفته از فروشگاه‌ساز</p>
        </div>
      </footer>
    </div>
  );
}
