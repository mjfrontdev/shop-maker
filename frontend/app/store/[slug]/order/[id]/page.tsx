'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ordersApi } from '@/lib/api';
import { formatPrice, formatDate, getStatusLabel, getStatusColor } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { LoadingPage } from '@/components/ui/Spinner';
import { CheckCircle, ArrowRight, Package, MapPin, Phone, User } from 'lucide-react';

interface Order {
  id: string;
  status: string;
  total: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: {
      id: string;
      title: string;
      image: string | null;
    };
  }>;
  store: {
    id: string;
    name: string;
    slug: string;
  };
}

export default function OrderPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await ordersApi.getById(orderId);
        setOrder(response.data);
      } catch (err) {
        router.push(`/store/${slug}`);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, slug, router]);

  if (loading) return <LoadingPage />;

  if (!order) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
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

      <div className="container mx-auto px-4 py-8">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            سفارش شما ثبت شد!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            شماره سفارش: {order.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    وضعیت سفارش
                  </h2>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">تاریخ ثبت:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Items Card */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  اقلام سفارش
                </h2>
              </CardHeader>
              <CardContent className="divide-y divide-gray-200 dark:divide-gray-700">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {item.product.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {item.quantity} عدد × {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="text-left">
                      <span className="font-bold text-gray-900 dark:text-white">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Customer Info */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  اطلاعات خریدار
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">نام</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {order.customerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <Phone className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">شماره تماس</p>
                    <p className="font-medium text-gray-900 dark:text-white ltr" dir="ltr">
                      {order.customerPhone}
                    </p>
                  </div>
                </div>

                {order.customerAddress && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">آدرس</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {order.customerAddress}
                      </p>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-gray-900 dark:text-white">مجموع پرداختی:</span>
                    <span className="text-primary-600">{formatPrice(order.total)}</span>
                  </div>
                </div>

                <Link href={`/store/${slug}`}>
                  <Button variant="outline" className="w-full">
                    ادامه خرید
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
