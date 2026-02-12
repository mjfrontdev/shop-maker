'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { pagesApi } from '@/lib/api';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  ArrowRight,
  Paintbrush,
} from 'lucide-react';

interface Page {
  id: string;
  title: string;
  slug: string;
  isActive: boolean;
  order: number;
  createdAt: string;
}

export default function PagesPage() {
  const { currentStore } = useStoreStore();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [formData, setFormData] = useState({ title: '', slug: '', content: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPages();
  }, [currentStore]);

  const fetchPages = async () => {
    if (!currentStore) return;
    try {
      const response = await pagesApi.getByStoreId(currentStore.id);
      setPages(response.data);
    } catch (error) {
      console.error('Error fetching pages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPage(null);
    setFormData({ title: '', slug: '', content: '' });
    setShowModal(true);
  };

  const handleEdit = (page: Page) => {
    setEditingPage(page);
    setFormData({ title: page.title, slug: page.slug, content: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStore) return;

    setSaving(true);
    try {
      if (editingPage) {
        await pagesApi.update(editingPage.id, formData);
        toast.success('صفحه با موفقیت ویرایش شد');
      } else {
        await pagesApi.create({ ...formData, storeId: currentStore.id });
        toast.success('صفحه با موفقیت ایجاد شد');
      }
      setShowModal(false);
      fetchPages();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره صفحه');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (page: Page) => {
    if (!confirm(`آیا از حذف صفحه "${page.title}" مطمئن هستید؟`)) return;

    try {
      await pagesApi.delete(page.id);
      toast.success('صفحه با موفقیت حذف شد');
      fetchPages();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف صفحه');
    }
  };

  const handleToggleActive = async (page: Page) => {
    try {
      await pagesApi.update(page.id, { isActive: !page.isActive });
      toast.success(page.isActive ? 'صفحه غیرفعال شد' : 'صفحه فعال شد');
      fetchPages();
    } catch (error: any) {
      toast.error('خطا در تغییر وضعیت');
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u0600-\u06FF-]/g, '');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/panel/content">
            <Button variant="ghost" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
              بازگشت
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              صفحات
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              مدیریت صفحات سفارشی فروشگاه
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>
          صفحه جدید
        </Button>
      </div>

      {pages.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={FileText}
              title="هنوز صفحه‌ای ایجاد نشده"
              description="صفحات سفارشی مثل درباره ما، تماس با ما و... ایجاد کنید"
              action={{
                label: 'ایجاد صفحه',
                onClick: handleCreate,
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pages.map((page) => (
            <Card key={page.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {page.title}
                      </h3>
                      <p className="text-sm text-gray-500">/{page.slug}</p>
                    </div>
                    <Badge variant={page.isActive ? 'success' : 'default'}>
                      {page.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentStore && (
                      <Link
                        href={`/store/${currentStore.slug}/page/${page.slug}`}
                        target="_blank"
                      >
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    <Link href={`/panel/content/pages/${page.id}/builder`}>
                      <Button variant="ghost" size="sm" title="صفحه‌ساز">
                        <Paintbrush className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(page)}
                    >
                      {page.isActive ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(page)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(page)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingPage ? 'ویرایش صفحه' : 'ایجاد صفحه جدید'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="عنوان صفحه"
            value={formData.title}
            onChange={(e) => {
              const title = e.target.value;
              setFormData({
                ...formData,
                title,
                slug: editingPage ? formData.slug : generateSlug(title),
              });
            }}
            required
          />
          <Input
            label="نشانی (Slug)"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            dir="ltr"
            required
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              انصراف
            </Button>
            <Button type="submit" loading={saving}>
              {editingPage ? 'ذخیره تغییرات' : 'ایجاد صفحه'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
