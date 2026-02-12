'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { faqsApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  HelpCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

export default function FAQPage() {
  const { currentStore } = useStoreStore();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [formData, setFormData] = useState({ question: '', answer: '' });
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchFAQs();
  }, [currentStore]);

  const fetchFAQs = async () => {
    if (!currentStore) return;
    try {
      const response = await faqsApi.getByStoreId(currentStore.id);
      setFaqs(response.data);
    } catch (error) {
      console.error('Error fetching FAQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingFAQ(null);
    setFormData({ question: '', answer: '' });
    setShowModal(true);
  };

  const handleEdit = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFormData({ question: faq.question, answer: faq.answer });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStore) return;

    setSaving(true);
    try {
      if (editingFAQ) {
        await faqsApi.update(editingFAQ.id, formData);
        toast.success('سوال با موفقیت ویرایش شد');
      } else {
        await faqsApi.create({ ...formData, storeId: currentStore.id });
        toast.success('سوال با موفقیت ایجاد شد');
      }
      setShowModal(false);
      fetchFAQs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره سوال');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (faq: FAQ) => {
    if (!confirm('آیا از حذف این سوال مطمئن هستید؟')) return;

    try {
      await faqsApi.delete(faq.id);
      toast.success('سوال با موفقیت حذف شد');
      fetchFAQs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف سوال');
    }
  };

  const handleToggleActive = async (faq: FAQ) => {
    try {
      await faqsApi.update(faq.id, { isActive: !faq.isActive });
      toast.success(faq.isActive ? 'سوال غیرفعال شد' : 'سوال فعال شد');
      fetchFAQs();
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
              سوالات متداول
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              مدیریت FAQ فروشگاه
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>
          سوال جدید
        </Button>
      </div>

      {faqs.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={HelpCircle}
              title="هنوز سوالی ایجاد نشده"
              description="سوالات متداول مشتریان را اینجا اضافه کنید"
              action={{
                label: 'ایجاد سوال',
                onClick: handleCreate,
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {faqs.map((faq) => (
            <Card key={faq.id}>
              <CardContent className="p-0">
                <button
                  className="w-full p-4 flex items-center justify-between text-right"
                  onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                      <HelpCircle className="h-4 w-4 text-yellow-600" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {faq.question}
                    </span>
                    {!faq.isActive && (
                      <Badge variant="secondary">غیرفعال</Badge>
                    )}
                  </div>
                  {expandedId === faq.id ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                {expandedId === faq.id && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mr-11">
                      <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                        {faq.answer}
                      </p>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(faq)}
                      >
                        {faq.isActive ? (
                          <>
                            <EyeOff className="h-4 w-4 ml-1" />
                            غیرفعال
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 ml-1" />
                            فعال
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(faq)}
                      >
                        <Edit className="h-4 w-4 ml-1" />
                        ویرایش
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(faq)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 ml-1" />
                        حذف
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingFAQ ? 'ویرایش سوال' : 'ایجاد سوال جدید'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="سوال"
            value={formData.question}
            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              پاسخ
            </label>
            <textarea
              value={formData.answer}
              onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              انصراف
            </Button>
            <Button type="submit" loading={saving}>
              {editingFAQ ? 'ذخیره تغییرات' : 'ایجاد سوال'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
