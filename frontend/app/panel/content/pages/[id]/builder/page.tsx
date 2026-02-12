'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { pagesApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { PageBuilder } from '@/components/builder';
import { Block } from '@/components/builder/types';
import toast from 'react-hot-toast';
import { ArrowRight, Save } from 'lucide-react';

interface PageData {
  id: string;
  title: string;
  slug: string;
  content: string;
}

export default function PageBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const pageId = params.id as string;
  const { currentStore } = useStoreStore();

  const [page, setPage] = useState<PageData | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await pagesApi.getById(pageId);
        setPage(response.data);
        
        // Parse blocks from content
        try {
          const content = JSON.parse(response.data.content);
          if (Array.isArray(content)) {
            setBlocks(content);
          }
        } catch (e) {
          // Content is not JSON or not an array
          setBlocks([]);
        }
      } catch (error) {
        console.error('Error fetching page:', error);
        toast.error('خطا در دریافت اطلاعات صفحه');
        router.push('/panel/content/pages');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [pageId, router]);

  const handleSave = async () => {
    if (!page) return;

    setSaving(true);
    try {
      await pagesApi.update(page.id, {
        content: JSON.stringify(blocks),
      });
      toast.success('تغییرات ذخیره شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره تغییرات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!page) {
    return null;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/panel/content/pages">
            <Button variant="ghost" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
              بازگشت
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              ویرایش صفحه: {page.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              بلوک‌ها را بکشید و رها کنید تا صفحه خود را بسازید
            </p>
          </div>
        </div>
        <Button
          onClick={handleSave}
          loading={saving}
          icon={<Save className="h-4 w-4" />}
        >
          ذخیره تغییرات
        </Button>
      </div>

      {/* Page Builder */}
      <PageBuilder
        blocks={blocks}
        onBlocksChange={setBlocks}
        primaryColor={currentStore?.primaryColor}
      />
    </div>
  );
}
