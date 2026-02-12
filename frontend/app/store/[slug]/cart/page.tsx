'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { ordersApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/stores/cartStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ArrowRight, Plus, Minus, Trash2, ShoppingCart, Package } from 'lucide-react';

export default function CartPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { items, storeSlug, updateQuantity, removeItem, clearCart, getTotal } =
    useCartStore();

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [customerInfo, setCustomerInfo] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // If cart is for a different store, show empty
  const cartItems = storeSlug === slug ? items : [];
  const total = storeSlug === slug ? getTotal() : 0;

  const validateCheckout = () => {
    const newErrors: Record<string, string> = {};
    if (!customerInfo.customerName) {
      newErrors.customerName = 'نام الزامی است';
    }
    if (!customerInfo.customerPhone) {
      newErrors.customerPhone = 'شماره تماس الزامی است';
    } else if (!/^09\d{9}$/.test(customerInfo.customerPhone)) {
      newErrors.customerPhone = 'شماره موبایل معتبر وارد کنید (مثال: 09123456789)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = async () => {
    if (!validateCheckout()) return;

    setLoading(true);
    try {
      const orderData = {
        storeSlug: slug,
        ...customerInfo,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const response = await ordersApi.create(orderData);
      const orderId = response.data.order.id;

      // Mock payment
      await ordersApi.mockPayment(orderId);

      clearCart();
      toast.success('سفارش شما با موفقیت ثبت شد!');
      router.push(`/store/${slug}/order/${orderId}`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'خطا در ثبت سفارش';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="container mx-auto px-4 h-16 flex items-center">
            <Link
              href={`/store/${slug}`}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowRight className="h-5 w-5" />
              <span>بازگشت به فروشگاه</span>
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-16">
          <EmptyState
            icon={ShoppingCart}
            title="سبد خرید خالی است"
            description="هنوز محصولی به سبد خرید اضافه نکرده‌اید"
            action={{
              label: 'مشاهده محصولات',
              onClick: () => router.push(`/store/${slug}`),
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href={`/store/${slug}`}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowRight className="h-5 w-5" />
            <span>بازگشت به فروشگاه</span>
          </Link>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            سبد خرید
          </h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {step === 'cart' ? (
              cartItems.map((item) => (
                <Card key={item.productId}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden relative flex-shrink-0">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 truncate">
                          {item.title}
                        </h3>
                        <p className="text-primary-600 font-bold mb-3">
                          {formatPrice(item.price)}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                            <button
                              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1)
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-10 text-center">{item.quantity}</span>
                            <button
                              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            onClick={() => removeItem(item.productId)}
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    اطلاعات خریدار
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    لطفاً اطلاعات خود را برای ارسال سفارش وارد کنید
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="نام و نام خانوادگی"
                    placeholder="نام خود را وارد کنید"
                    value={customerInfo.customerName}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, customerName: e.target.value })
                    }
                    error={errors.customerName}
                  />
                  <Input
                    label="شماره موبایل"
                    placeholder="09123456789"
                    value={customerInfo.customerPhone}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, customerPhone: e.target.value })
                    }
                    error={errors.customerPhone}
                    className="ltr text-left"
                    dir="ltr"
                  />
                  <Input
                    label="آدرس (اختیاری)"
                    placeholder="آدرس کامل برای ارسال"
                    value={customerInfo.customerAddress}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, customerAddress: e.target.value })
                    }
                  />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  خلاصه سفارش
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>تعداد اقلام:</span>
                    <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>هزینه ارسال:</span>
                    <span className="text-green-600">رایگان</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                    <span>مجموع:</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <Button className="w-full" onClick={() => setStep('checkout')}>
                    ادامه خرید
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      loading={loading}
                      onClick={handleCheckout}
                    >
                      پرداخت و ثبت سفارش
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() => setStep('cart')}
                    >
                      بازگشت به سبد
                    </Button>
                  </div>
                )}

                <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                  پرداخت به صورت فیک (دمو) انجام می‌شود
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
