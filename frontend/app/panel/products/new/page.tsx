'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useStoreStore } from '@/stores/storeStore';
import { productsApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { ArrowRight, Package } from 'lucide-react';

export default function NewProductPage() {
  const router = useRouter();
  const { currentStore } = useStoreStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock: '',
    image: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) {
      newErrors.title = 'عنوان محصول الزامی است';
    }
    if (!formData.price) {
      newErrors.price = 'قیمت الزامی است';
    } else if (parseInt(formData.price) < 0) {
      newErrors.price = 'قیمت نمی‌تواند منفی باشد';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !currentStore) return;

    setLoading(true);
    try {
      await productsApi.create({
        title: formData.title,
        description: formData.description || undefined,
        price: parseInt(formData.price),
        stock: parseInt(formData.stock) || 0,
        image: formData.image || undefined,
        storeId: currentStore.id,
      });
      toast.success('محصول با موفقیت ایجاد شد');
      router.push('/panel/products');
    } catch (error: any) {
      const message = error.response?.data?.message || 'خطا در ایجاد محصول';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!currentStore) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">
          لطفاً ابتدا یک فروشگاه انتخاب کنید
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <Link
          href="/panel/products"
          className="inline-flex items-center gap-1 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به محصولات
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          افزودن محصول جدید
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          اطلاعات محصول جدید را وارد کنید تا در فروشگاه نمایش داده شود.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            اطلاعات محصول
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="عنوان محصول *"
              placeholder="مثال: گوشی موبایل سامسونگ"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              error={errors.title}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                توضیحات
              </label>
              <textarea
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-500 transition-all duration-200"
                rows={4}
                placeholder="توضیحات محصول را وارد کنید..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="قیمت (تومان) *"
                type="number"
                placeholder="مثال: 15000000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                error={errors.price}
                min="0"
              />
              <Input
                label="موجودی"
                type="number"
                placeholder="مثال: 10"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                min="0"
              />
            </div>

            <Input
              label="لینک تصویر"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              hint="لینک تصویر محصول را وارد کنید (اختیاری)"
              className="ltr text-left"
              dir="ltr"
            />

            <div className="flex gap-4 pt-4">
              <Button type="submit" loading={loading}>
                ایجاد محصول
              </Button>
              <Link href="/panel/products">
                <Button type="button" variant="outline">
                  انصراف
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
