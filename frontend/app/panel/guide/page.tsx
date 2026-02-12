'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import {
  Store,
  Package,
  ShoppingCart,
  Settings,
  Palette,
  Users,
  HelpCircle,
  ExternalLink,
  ChevronLeft,
  Lightbulb,
  CheckCircle,
} from 'lucide-react';

const guides = [
  {
    id: 'getting-started',
    title: 'شروع کار',
    icon: Store,
    description: 'چگونه فروشگاه خود را راه‌اندازی کنیم؟',
    steps: [
      'پس از ورود به پنل، اگر فروشگاهی ندارید، یک فروشگاه جدید ایجاد کنید.',
      'نام و آدرس (slug) فروشگاه را وارد کنید. آدرس فقط می‌تواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد.',
      'رنگ و تم فروشگاه را از بخش تنظیمات شخصی‌سازی کنید.',
      'لینک فروشگاه خود را با مشتریان به اشتراک بگذارید.',
    ],
  },
  {
    id: 'products',
    title: 'مدیریت محصولات',
    icon: Package,
    description: 'چگونه محصولات اضافه و مدیریت کنیم؟',
    steps: [
      'از منوی سمت راست، وارد بخش «محصولات» شوید.',
      'روی دکمه «افزودن محصول» کلیک کنید.',
      'عنوان، قیمت و توضیحات محصول را وارد کنید.',
      'می‌توانید لینک تصویر محصول را نیز اضافه کنید.',
      'برای ویرایش یا حذف، از آیکون‌های کنار هر محصول استفاده کنید.',
      'با آیکون چشم می‌توانید محصول را فعال/غیرفعال کنید.',
    ],
  },
  {
    id: 'orders',
    title: 'مدیریت سفارشات',
    icon: ShoppingCart,
    description: 'چگونه سفارشات را پیگیری کنیم؟',
    steps: [
      'وقتی مشتری سفارشی ثبت می‌کند، در بخش «سفارشات» نمایش داده می‌شود.',
      'هر سفارش شامل اطلاعات خریدار، محصولات و مبلغ کل است.',
      'می‌توانید وضعیت سفارش را تغییر دهید (در انتظار، پرداخت شده، ارسال شده، تکمیل شده و...).',
      'با کلیک روی «جزئیات» می‌توانید اطلاعات کامل سفارش را مشاهده کنید.',
    ],
  },
  {
    id: 'customization',
    title: 'شخصی‌سازی فروشگاه',
    icon: Palette,
    description: 'چگونه ظاهر فروشگاه را تغییر دهیم؟',
    steps: [
      'از منو وارد بخش «تنظیمات» شوید.',
      'در تب «ظاهر و تم»، رنگ اصلی فروشگاه را انتخاب کنید.',
      'تم پیش‌فرض فروشگاه را بین روشن و تیره انتخاب کنید.',
      'لوگو فروشگاه را با وارد کردن لینک تصویر تنظیم کنید.',
      'تغییرات را ذخیره کنید تا در فروشگاه اعمال شوند.',
    ],
  },
];

const tips = [
  {
    title: 'تصاویر با کیفیت',
    description: 'از تصاویر با کیفیت و واضح برای محصولات استفاده کنید. تصاویر مربعی بهتر نمایش داده می‌شوند.',
  },
  {
    title: 'توضیحات کامل',
    description: 'توضیحات محصول را کامل بنویسید تا مشتریان اطلاعات کافی داشته باشند.',
  },
  {
    title: 'قیمت‌گذاری شفاف',
    description: 'قیمت‌ها را به صورت شفاف و بدون ابهام وارد کنید.',
  },
  {
    title: 'پاسخگویی سریع',
    description: 'سفارشات را سریع پردازش کنید و وضعیت آن‌ها را بروز نگه دارید.',
  },
];

const faqs = [
  {
    question: 'چگونه می‌توانم فروشگاه خود را به دیگران معرفی کنم؟',
    answer: 'لینک فروشگاه شما به صورت /store/[آدرس-فروشگاه] است. این لینک را در شبکه‌های اجتماعی یا با مشتریان به اشتراک بگذارید.',
  },
  {
    question: 'آیا می‌توانم چند فروشگاه داشته باشم؟',
    answer: 'بله! می‌توانید از بخش تنظیمات، فروشگاه‌های جدید ایجاد کنید و بین آن‌ها جابجا شوید.',
  },
  {
    question: 'پرداخت چگونه انجام می‌شود؟',
    answer: 'در این نسخه دمو، پرداخت به صورت فیک انجام می‌شود. در نسخه اصلی، درگاه پرداخت واقعی متصل خواهد شد.',
  },
  {
    question: 'آیا می‌توانم محصولات را به صورت موقت غیرفعال کنم؟',
    answer: 'بله! با کلیک روی آیکون چشم در لیست محصولات، می‌توانید محصول را بدون حذف، غیرفعال کنید.',
  },
];

export default function GuidePage() {
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          راهنمای استفاده
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          در این صفحه می‌توانید با نحوه استفاده از پنل فروشنده آشنا شوید.
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {guides.map((guide) => (
          <a
            key={guide.id}
            href={`#${guide.id}`}
            className="flex flex-col items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 hover:shadow-md transition-all"
          >
            <guide.icon className="h-8 w-8 text-primary-600 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white text-center">
              {guide.title}
            </span>
          </a>
        ))}
      </div>

      {/* Guide Sections */}
      <div className="space-y-8">
        {guides.map((guide) => (
          <Card key={guide.id} id={guide.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-xl flex items-center justify-center">
                  <guide.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {guide.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {guide.description}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {guide.steps.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-sm font-medium text-primary-600">
                      {index + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tips Section */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-xl flex items-center justify-center">
              <Lightbulb className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                نکات مهم
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                چند نکته برای موفقیت بیشتر فروشگاه شما
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {tips.map((tip, index) => (
              <div
                key={index}
                className="flex gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"
              >
                <CheckCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                    {tip.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {tip.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center">
              <HelpCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                سوالات متداول
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                پاسخ سوالات رایج کاربران
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg"
              >
                <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-start gap-2">
                  <span className="text-primary-600">س:</span>
                  {faq.question}
                </h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm pr-5">
                  <span className="text-green-600 font-medium">ج:</span> {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-8 flex flex-wrap gap-4">
        <Link href="/panel">
          <Button variant="outline" icon={<ChevronLeft className="h-4 w-4" />}>
            بازگشت به داشبورد
          </Button>
        </Link>
        <Link href="/panel/products/new">
          <Button icon={<Package className="h-4 w-4" />}>
            افزودن محصول
          </Button>
        </Link>
      </div>
    </div>
  );
}
