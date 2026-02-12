'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useStoreStore } from '@/stores/storeStore';
import { productsApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { Tooltip } from '@/components/ui/Tooltip';
import { Plus, Package, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function ProductsPage() {
  const { currentStore } = useStoreStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!currentStore) {
        setLoading(false);
        return;
      }

      try {
        const response = await productsApi.getByStoreId(currentStore.id);
        setProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
        toast.error('خطا در بارگذاری محصولات');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentStore]);

  const handleToggleActive = async (productId: string) => {
    try {
      const response = await productsApi.toggleActive(productId);
      setProducts(products.map((p) => (p.id === productId ? response.data : p)));
      toast.success(response.data.isActive ? 'محصول فعال شد' : 'محصول غیرفعال شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در تغییر وضعیت');
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;

    try {
      await productsApi.delete(productId);
      setProducts(products.filter((p) => p.id !== productId));
      toast.success('محصول با موفقیت حذف شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف محصول');
    }
  };

  if (!currentStore) {
    return (
      <EmptyState
        icon={Package}
        title="فروشگاهی انتخاب نشده"
        description="لطفاً ابتدا یک فروشگاه انتخاب کنید"
      />
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            محصولات
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            در این بخش می‌توانید محصولات فروشگاه خود را اضافه یا ویرایش کنید.
          </p>
        </div>
        <Link href="/panel/products/new">
          <Button icon={<Plus className="h-4 w-4" />}>
            افزودن محصول
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : products.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={Package}
              title="محصولی ندارید"
              description="اولین محصول خود را اضافه کنید تا در فروشگاه نمایش داده شود"
              action={{
                label: 'افزودن محصول',
                onClick: () => (window.location.href = '/panel/products/new'),
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Package className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                {!product.isActive && (
                  <div className="absolute top-2 right-2">
                    <Badge variant="warning">غیرفعال</Badge>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-1">
                  {product.title}
                </h3>
                <p className="text-lg font-bold text-primary-600 mb-2">
                  {formatPrice(product.price)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  موجودی: {product.stock} عدد
                </p>

                <div className="flex items-center gap-2">
                  <Tooltip content="ویرایش">
                    <Link href={`/panel/products/${product.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </Link>
                  </Tooltip>
                  <Tooltip content={product.isActive ? 'غیرفعال کردن' : 'فعال کردن'}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(product.id)}
                    >
                      {product.isActive ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </Tooltip>
                  <Tooltip content="حذف">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
