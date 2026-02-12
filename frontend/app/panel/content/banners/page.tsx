'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { bannersApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  Image,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  order: number;
  isActive: boolean;
}

export default function BannersPage() {
  const { currentStore } = useStoreStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({ title: '', image: '', link: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, [currentStore]);

  const fetchBanners = async () => {
    if (!currentStore) return;
    try {
      const response = await bannersApi.getByStoreId(currentStore.id);
      setBanners(response.data);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingBanner(null);
    setFormData({ title: '', image: '', link: '' });
    setShowModal(true);
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      image: banner.image,
      link: banner.link || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStore) return;

    setSaving(true);
    try {
      if (editingBanner) {
        await bannersApi.update(editingBanner.id, formData);
        toast.success('بنر با موفقیت ویرایش شد');
      } else {
        await bannersApi.create({ ...formData, storeId: currentStore.id });
        toast.success('بنر با موفقیت ایجاد شد');
      }
      setShowModal(false);
      fetchBanners();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره بنر');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner: Banner) => {
    if (!confirm(`آیا از حذف بنر "${banner.title}" مطمئن هستید؟`)) return;

    try {
      await bannersApi.delete(banner.id);
      toast.success('بنر با موفقیت حذف شد');
      fetchBanners();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف بنر');
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      await bannersApi.update(banner.id, { isActive: !banner.isActive });
      toast.success(banner.isActive ? 'بنر غیرفعال شد' : 'بنر فعال شد');
      fetchBanners();
    } catch (error: any) {
      toast.error('خطا در تغییر وضعیت');
    }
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
              بنرها و اسلایدر
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              مدیریت بنرهای تبلیغاتی صفحه اصلی
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>
          بنر جدید
        </Button>
      </div>

      {banners.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={Image}
              title="هنوز بنری ایجاد نشده"
              description="بنرهای تبلیغاتی برای صفحه اصلی فروشگاه ایجاد کنید"
              action={{
                label: 'ایجاد بنر',
                onClick: handleCreate,
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((banner) => (
            <Card key={banner.id} className="overflow-hidden">
              <div className="relative">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-48 object-cover"
                />
                {!banner.isActive && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Badge variant="secondary">غیرفعال</Badge>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {banner.title}
                    </h3>
                    {banner.link && (
                      <a
                        href={banner.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        لینک
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(banner)}
                    >
                      {banner.isActive ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(banner)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(banner)}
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
        title={editingBanner ? 'ویرایش بنر' : 'ایجاد بنر جدید'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="عنوان"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <Input
            label="آدرس تصویر (URL)"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            dir="ltr"
            required
          />
          {formData.image && (
            <img
              src={formData.image}
              alt="پیش‌نمایش"
              className="w-full h-32 object-cover rounded-lg"
            />
          )}
          <Input
            label="لینک (اختیاری)"
            value={formData.link}
            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
            dir="ltr"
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
              {editingBanner ? 'ذخیره تغییرات' : 'ایجاد بنر'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
