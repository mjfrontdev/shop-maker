'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { blogApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  ArrowRight,
  Calendar,
} from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
}

export default function BlogPage() {
  const { currentStore } = useStoreStore();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    image: '',
    isPublished: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [currentStore]);

  const fetchPosts = async () => {
    if (!currentStore) return;
    try {
      const response = await blogApi.getByStoreId(currentStore.id);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPost(null);
    setFormData({ title: '', slug: '', excerpt: '', content: '', image: '', isPublished: false });
    setShowModal(true);
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      content: post.content,
      image: post.image || '',
      isPublished: post.isPublished,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStore) return;

    setSaving(true);
    try {
      if (editingPost) {
        await blogApi.update(editingPost.id, formData);
        toast.success('مطلب با موفقیت ویرایش شد');
      } else {
        await blogApi.create({ ...formData, storeId: currentStore.id });
        toast.success('مطلب با موفقیت ایجاد شد');
      }
      setShowModal(false);
      fetchPosts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره مطلب');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`آیا از حذف مطلب "${post.title}" مطمئن هستید؟`)) return;

    try {
      await blogApi.delete(post.id);
      toast.success('مطلب با موفقیت حذف شد');
      fetchPosts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف مطلب');
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    try {
      await blogApi.update(post.id, { isPublished: !post.isPublished });
      toast.success(post.isPublished ? 'مطلب از انتشار خارج شد' : 'مطلب منتشر شد');
      fetchPosts();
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fa-IR');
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
              بلاگ
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              مدیریت مطالب و مقالات
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>
          مطلب جدید
        </Button>
      </div>

      {posts.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={BookOpen}
              title="هنوز مطلبی ایجاد نشده"
              description="مقالات و مطالب آموزشی برای مشتریان خود بنویسید"
              action={{
                label: 'ایجاد مطلب',
                onClick: handleCreate,
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-0">
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-40 object-cover rounded-t-xl"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {post.title}
                    </h3>
                    <Badge variant={post.isPublished ? 'success' : 'secondary'}>
                      {post.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                    </Badge>
                  </div>
                  {post.excerpt && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-gray-400">
                      <Calendar className="h-4 w-4" />
                      {formatDate(post.createdAt)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePublish(post)}
                      >
                        {post.isPublished ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(post)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(post)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
        title={editingPost ? 'ویرایش مطلب' : 'ایجاد مطلب جدید'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="عنوان"
            value={formData.title}
            onChange={(e) => {
              const title = e.target.value;
              setFormData({
                ...formData,
                title,
                slug: editingPost ? formData.slug : generateSlug(title),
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
          <Input
            label="خلاصه"
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              محتوا
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={6}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <Input
            label="تصویر (URL)"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            dir="ltr"
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isPublished}
              onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">انتشار مطلب</span>
          </label>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              انصراف
            </Button>
            <Button type="submit" loading={saving}>
              {editingPost ? 'ذخیره تغییرات' : 'ایجاد مطلب'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
