'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { productsApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { LoadingPage } from '@/components/ui/Spinner';
import { ArrowRight } from 'lucide-react';

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock: '',
    image: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productsApi.getById(productId);
        const product = response.data;
        setFormData({
          title: product.title,
          description: product.description || '',
          price: product.price.toString(),
          stock: product.stock.toString(),
          image: product.image || '',
          isActive: product.isActive,
        });
      } catch (error) {
        toast.error('محصول یافت نشد');
        router.push('/panel/products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId, router]);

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
    if (!validate()) return;

    setSaving(true);
    try {
      await productsApi.update(productId, {
        title: formData.title,
        description: formData.description || undefined,
        price: parseInt(formData.price),
        stock: parseInt(formData.stock) || 0,
        image: formData.image || undefined,
        isActive: formData.isActive,
      });
      toast.success('محصول با موفقیت بروزرسانی شد');
      router.push('/panel/products');
    } catch (error: any) {
      const message = error.response?.data?.message || 'خطا در بروزرسانی محصول';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingPage />;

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
          ویرایش محصول
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          اطلاعات محصول را ویرایش کنید.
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

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <label htmlFor="isActive" className="text-gray-700 dark:text-gray-300">
                محصول فعال باشد (در فروشگاه نمایش داده شود)
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" loading={saving}>
                ذخیره تغییرات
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
