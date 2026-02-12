'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { analyticsApi, storesApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { StatCard } from '@/components/charts/StatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import {
  Package,
  ShoppingCart,
  DollarSign,
  Eye,
  Plus,
  Store,
  ArrowLeft,
  TrendingUp,
  Calendar,
} from 'lucide-react';

interface AnalyticsOverview {
  views: { today: number; week: number; total: number };
  orders: { total: number; thisMonth: number };
  revenue: { total: number; thisMonth: number };
  products: { total: number; active: number };
}

interface DailyStats {
  date: string;
  views: number;
  orders: number;
  revenue: number;
}

interface TopProduct {
  id: string;
  title: string;
  image?: string;
  totalSold: number;
  totalRevenue: number;
}

export default function DashboardPage() {
  const { currentStore, myStores } = useStoreStore();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<7 | 14 | 30>(30);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!currentStore) {
        setLoading(false);
        return;
      }

      try {
        const [overviewRes, dailyRes, topRes] = await Promise.all([
          analyticsApi.getOverview(currentStore.id),
          analyticsApi.getDailyStats(currentStore.id, dateRange),
          analyticsApi.getTopProducts(currentStore.id, 5),
        ]);

        setOverview(overviewRes.data);
        setDailyStats(dailyRes.data);
        setTopProducts(topRes.data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [currentStore, dateRange]);

  // No stores yet
  if (!loading && myStores.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={Store}
              title="هنوز فروشگاهی ندارید"
              description="برای شروع کار، اولین فروشگاه خود را ایجاد کنید"
              action={{
                label: 'ایجاد فروشگاه',
                onClick: () => (window.location.href = '/panel/settings?tab=store'),
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const formatDateLabel = (date: string) => {
    const d = new Date(date);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          داشبورد
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          خوش آمدید! در این صفحه خلاصه‌ای از وضعیت فروشگاه خود را مشاهده کنید.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="بازدید امروز"
              value={overview?.views.today || 0}
              icon={Eye}
              color="blue"
              trend={{
                value: overview?.views.week ? Math.round((overview.views.today / overview.views.week) * 100) : 0,
                label: 'از هفته',
              }}
            />
            <StatCard
              title="سفارشات این ماه"
              value={overview?.orders.thisMonth || 0}
              icon={ShoppingCart}
              color="green"
              trend={{
                value: overview?.orders.total ? Math.round((overview.orders.thisMonth / overview.orders.total) * 100) : 0,
                label: 'از کل',
              }}
            />
            <StatCard
              title="درآمد این ماه"
              value={formatPrice(overview?.revenue.thisMonth || 0)}
              icon={DollarSign}
              color="purple"
            />
            <StatCard
              title="محصولات فعال"
              value={`${overview?.products.active || 0} از ${overview?.products.total || 0}`}
              icon={Package}
              color="yellow"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Revenue Chart */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  روند درآمد
                </h2>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(Number(e.target.value) as 7 | 14 | 30)}
                    className="text-sm bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1"
                  >
                    <option value={7}>۷ روز اخیر</option>
                    <option value={14}>۱۴ روز اخیر</option>
                    <option value={30}>۳۰ روز اخیر</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                {dailyStats.length > 0 ? (
                  <AreaChart
                    data={dailyStats}
                    dataKey="revenue"
                    color="#8b5cf6"
                    height={280}
                    formatValue={(v) => formatPrice(v)}
                    formatXAxis={formatDateLabel}
                  />
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-gray-500">
                    داده‌ای برای نمایش وجود ندارد
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  پرفروش‌ترین محصولات
                </h2>
              </CardHeader>
              <CardContent>
                {topProducts.length > 0 ? (
                  <div className="space-y-4">
                    {topProducts.map((product, index) => (
                      <div key={product.id} className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-600 text-sm font-medium">
                          {(index + 1).toLocaleString('fa-IR')}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {product.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {product.totalSold.toLocaleString('fa-IR')} فروش
                          </p>
                        </div>
                        <span className="text-sm font-medium text-green-600">
                          {formatPrice(product.totalRevenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-500">
                    هنوز فروشی ثبت نشده
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Views Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  آمار بازدید
                </h2>
              </CardHeader>
              <CardContent>
                {dailyStats.length > 0 ? (
                  <AreaChart
                    data={dailyStats}
                    dataKey="views"
                    color="#3b82f6"
                    height={250}
                    formatXAxis={formatDateLabel}
                  />
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-gray-500">
                    داده‌ای برای نمایش وجود ندارد
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  تعداد سفارشات
                </h2>
              </CardHeader>
              <CardContent>
                {dailyStats.length > 0 ? (
                  <AreaChart
                    data={dailyStats}
                    dataKey="orders"
                    color="#10b981"
                    height={250}
                    formatXAxis={formatDateLabel}
                  />
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-gray-500">
                    داده‌ای برای نمایش وجود ندارد
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Guide */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  دسترسی سریع
                </h2>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/panel/products/new">
                  <Button variant="outline" className="w-full justify-start" icon={<Plus className="h-4 w-4" />}>
                    افزودن محصول جدید
                  </Button>
                </Link>
                <Link href="/panel/orders">
                  <Button variant="outline" className="w-full justify-start" icon={<ShoppingCart className="h-4 w-4" />}>
                    مشاهده سفارشات
                  </Button>
                </Link>
                <Link href="/panel/content">
                  <Button variant="outline" className="w-full justify-start" icon={<TrendingUp className="h-4 w-4" />}>
                    مدیریت محتوا
                  </Button>
                </Link>
                {currentStore && (
                  <Link href={`/store/${currentStore.slug}`} target="_blank">
                    <Button variant="outline" className="w-full justify-start" icon={<Store className="h-4 w-4" />}>
                      مشاهده فروشگاه
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  راهنمای شروع
                </h2>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 font-medium flex-shrink-0">
                      ۱
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      محصولات خود را از بخش «محصولات» اضافه کنید
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 font-medium flex-shrink-0">
                      ۲
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      تنظیمات فروشگاه را از بخش «تنظیمات» شخصی‌سازی کنید
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 font-medium flex-shrink-0">
                      ۳
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      صفحات و بنرهای فروشگاه را از «مدیریت محتوا» تنظیم کنید
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 font-medium flex-shrink-0">
                      ۴
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      لینک فروشگاه را با مشتریان به اشتراک بگذارید
                    </span>
                  </li>
                </ul>
                <Link href="/panel/guide" className="inline-flex items-center gap-1 text-primary-600 text-sm mt-4 hover:underline">
                  راهنمای کامل
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
