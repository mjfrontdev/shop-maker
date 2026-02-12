'use client';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuthStore } from '@/stores/authStore';
import { Store, ShoppingBag, Palette, BarChart3, Moon, Sun, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user } = useAuthStore();

  const features = [
    {
      icon: Store,
      title: 'فروشگاه اختصاصی',
      description: 'به راحتی فروشگاه آنلاین خود را بسازید و شروع به فروش کنید',
    },
    {
      icon: Palette,
      title: 'قابلیت شخصی‌سازی',
      description: 'رنگ، تم و ظاهر فروشگاهتان را مطابق سلیقه خود تغییر دهید',
    },
    {
      icon: ShoppingBag,
      title: 'مدیریت محصولات',
      description: 'محصولات خود را به سادگی اضافه، ویرایش و مدیریت کنید',
    },
    {
      icon: BarChart3,
      title: 'گزارش و آمار',
      description: 'از وضعیت فروش و سفارشات خود مطلع شوید',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <Store className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              فروشگاه‌ساز
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={toggleTheme}>
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>

            {isAuthenticated ? (
              <Link href="/panel">
                <Button>
                  ورود به پنل
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost">ورود</Button>
                </Link>
                <Link href="/auth/register">
                  <Button>ثبت‌نام رایگان</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            فروشگاه آنلاین خود را
            <br />
            <span className="text-primary-600">در چند دقیقه</span> بسازید
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
            بدون نیاز به دانش فنی، فروشگاه اختصاصی خود را راه‌اندازی کنید و شروع به فروش محصولاتتان کنید.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button size="lg">
                شروع رایگان
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/store/digikala-mini">
              <Button variant="outline" size="lg">
                مشاهده دمو
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-100 dark:bg-gray-800/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            امکانات فروشگاه‌ساز
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} hover className="text-center">
                <CardContent className="py-8">
                  <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-7 w-7 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Stores Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
            فروشگاه‌های نمونه
          </h2>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-12">
            چند فروشگاه نمونه را مشاهده کنید
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <Link href="/store/digikala-mini">
              <Card hover className="overflow-hidden">
                <div className="h-40 bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                  <span className="text-4xl font-bold text-white">DK</span>
                </div>
                <CardContent>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    دیجیکالا مینی
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    فروشگاه لوازم دیجیتال و الکترونیکی
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/store/nila-fashion">
              <Card hover className="overflow-hidden">
                <div className="h-40 bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <span className="text-4xl font-bold text-white">NF</span>
                </div>
                <CardContent>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    مد و پوشاک نیلا
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    بهترین پوشاک با کیفیت و قیمت مناسب
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto text-center text-gray-600 dark:text-gray-400">
          <p>© ۱۴۰۴ فروشگاه‌ساز - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}
