'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { pagesApi, blogApi, faqsApi, bannersApi } from '@/lib/api';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  FileText,
  BookOpen,
  HelpCircle,
  Image,
  Plus,
  ArrowLeft,
  Store,
} from 'lucide-react';

interface ContentCounts {
  pages: number;
  blogs: number;
  faqs: number;
  banners: number;
}

export default function ContentPage() {
  const { currentStore, myStores } = useStoreStore();
  const [counts, setCounts] = useState<ContentCounts>({ pages: 0, blogs: 0, faqs: 0, banners: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      if (!currentStore) {
        setLoading(false);
        return;
      }

      try {
        const [pagesRes, blogsRes, faqsRes, bannersRes] = await Promise.all([
          pagesApi.getByStoreId(currentStore.id),
          blogApi.getByStoreId(currentStore.id),
          faqsApi.getByStoreId(currentStore.id),
          bannersApi.getByStoreId(currentStore.id),
        ]);

        setCounts({
          pages: pagesRes.data.length,
          blogs: blogsRes.data.length,
          faqs: faqsRes.data.length,
          banners: bannersRes.data.length,
        });
      } catch (error) {
        console.error('Error fetching content counts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [currentStore]);

  if (!loading && myStores.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={Store}
              title="هنوز فروشگاهی ندارید"
              description="برای مدیریت محتوا، ابتدا یک فروشگاه ایجاد کنید"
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

  const contentSections = [
    {
      title: 'صفحات',
      description: 'مدیریت صفحات سفارشی فروشگاه',
      icon: FileText,
      count: counts.pages,
      href: '/panel/content/pages',
      color: 'bg-blue-500',
    },
    {
      title: 'بلاگ',
      description: 'مدیریت مطالب و مقالات',
      icon: BookOpen,
      count: counts.blogs,
      href: '/panel/content/blog',
      color: 'bg-green-500',
    },
    {
      title: 'سوالات متداول',
      description: 'مدیریت FAQ فروشگاه',
      icon: HelpCircle,
      count: counts.faqs,
      href: '/panel/content/faq',
      color: 'bg-yellow-500',
    },
    {
      title: 'بنرها و اسلایدر',
      description: 'مدیریت بنرهای تبلیغاتی',
      icon: Image,
      count: counts.banners,
      href: '/panel/content/banners',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          مدیریت محتوا
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          صفحات، بلاگ، سوالات متداول و بنرهای فروشگاه خود را مدیریت کنید
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {contentSections.map((section) => (
            <Card key={section.href} hover>
              <Link href={section.href}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 ${section.color} rounded-xl flex items-center justify-center`}>
                        <section.icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                          {section.title}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {section.description}
                        </p>
                        <p className="text-sm text-primary-600 mt-2">
                          {section.count.toLocaleString('fa-IR')} مورد
                        </p>
                      </div>
                    </div>
                    <ArrowLeft className="h-5 w-5 text-gray-400" />
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
