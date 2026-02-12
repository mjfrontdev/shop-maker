'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useStoreStore } from '@/stores/storeStore';
import { storesApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import { Store, Palette, Plus, Check, Users, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const colorOptions = [
  { name: 'آبی', value: '#3b82f6' },
  { name: 'قرمز', value: '#ef4444' },
  { name: 'بنفش', value: '#8b5cf6' },
  { name: 'سبز', value: '#10b981' },
  { name: 'نارنجی', value: '#f59e0b' },
  { name: 'صورتی', value: '#ec4899' },
  { name: 'آبی تیره', value: '#1e40af' },
  { name: 'خاکستری', value: '#6b7280' },
];

export default function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentStore, myStores, setCurrentStore, setMyStores } = useStoreStore();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'store');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Store form
  const [storeForm, setStoreForm] = useState({
    name: '',
    slug: '',
    description: '',
    primaryColor: '#3b82f6',
    theme: 'light',
    logo: '',
  });
  const [storeErrors, setStoreErrors] = useState<Record<string, string>>({});

  // New store form
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newStoreForm, setNewStoreForm] = useState({
    name: '',
    slug: '',
    description: '',
    primaryColor: '#3b82f6',
    theme: 'light',
  });

  useEffect(() => {
    if (currentStore) {
      setStoreForm({
        name: currentStore.name,
        slug: currentStore.slug,
        description: currentStore.description || '',
        primaryColor: currentStore.primaryColor,
        theme: currentStore.theme,
        logo: currentStore.logo || '',
      });
    }
  }, [currentStore]);

  const validateStore = (form: typeof storeForm) => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) {
      newErrors.name = 'نام فروشگاه الزامی است';
    }
    if (!form.slug.trim()) {
      newErrors.slug = 'آدرس فروشگاه الزامی است';
    } else if (!/^[a-z0-9-]+$/.test(form.slug)) {
      newErrors.slug = 'آدرس فقط می‌تواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد';
    }
    setStoreErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveStore = async () => {
    if (!currentStore || !validateStore(storeForm)) return;

    setSaving(true);
    try {
      const response = await storesApi.update(currentStore.id, storeForm);
      setCurrentStore(response.data);
      setMyStores(myStores.map((s) => (s.id === currentStore.id ? response.data : s)));
      toast.success('تغییرات ذخیره شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ذخیره تغییرات');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateStore = async () => {
    if (!validateStore(newStoreForm as typeof storeForm)) return;

    setSaving(true);
    try {
      const response = await storesApi.create(newStoreForm);
      setMyStores([...myStores, response.data]);
      setCurrentStore(response.data);
      setIsCreatingNew(false);
      setNewStoreForm({
        name: '',
        slug: '',
        description: '',
        primaryColor: '#3b82f6',
        theme: 'light',
      });
      toast.success('فروشگاه جدید ایجاد شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ایجاد فروشگاه');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'store', label: 'تنظیمات فروشگاه', icon: Store },
    { id: 'theme', label: 'ظاهر و تم', icon: Palette },
    { id: 'team', label: 'مدیریت تیم', icon: Users },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          تنظیمات
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          در این بخش می‌توانید تنظیمات فروشگاه خود را مدیریت کنید.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 border-b-2 transition-colors',
              activeTab === tab.id
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Store Settings Tab */}
      {activeTab === 'store' && (
        <div className="space-y-6">
          {/* Current Store Settings */}
          {currentStore ? (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  اطلاعات فروشگاه
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  اطلاعات اصلی فروشگاه خود را ویرایش کنید
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="نام فروشگاه *"
                  placeholder="مثال: دیجیکالا مینی"
                  value={storeForm.name}
                  onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                  error={storeErrors.name}
                />
                <Input
                  label="آدرس فروشگاه (slug) *"
                  placeholder="مثال: digikala-mini"
                  value={storeForm.slug}
                  onChange={(e) => setStoreForm({ ...storeForm, slug: e.target.value.toLowerCase() })}
                  error={storeErrors.slug}
                  hint={`آدرس فروشگاه: /store/${storeForm.slug || 'your-store'}`}
                  className="ltr text-left"
                  dir="ltr"
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    توضیحات
                  </label>
                  <textarea
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-500"
                    rows={3}
                    placeholder="توضیحات فروشگاه..."
                    value={storeForm.description}
                    onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
                  />
                </div>
                <Input
                  label="لینک لوگو"
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={storeForm.logo}
                  onChange={(e) => setStoreForm({ ...storeForm, logo: e.target.value })}
                  className="ltr text-left"
                  dir="ltr"
                />
                <Button onClick={handleSaveStore} loading={saving}>
                  ذخیره تغییرات
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  هنوز فروشگاهی ایجاد نکرده‌اید
                </p>
                <Button onClick={() => setIsCreatingNew(true)} icon={<Plus className="h-4 w-4" />}>
                  ایجاد فروشگاه
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Create New Store */}
          {(isCreatingNew || (!currentStore && myStores.length === 0)) && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  ایجاد فروشگاه جدید
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="نام فروشگاه *"
                  placeholder="مثال: فروشگاه من"
                  value={newStoreForm.name}
                  onChange={(e) => setNewStoreForm({ ...newStoreForm, name: e.target.value })}
                />
                <Input
                  label="آدرس فروشگاه (slug) *"
                  placeholder="مثال: my-store"
                  value={newStoreForm.slug}
                  onChange={(e) => setNewStoreForm({ ...newStoreForm, slug: e.target.value.toLowerCase() })}
                  hint="فقط حروف انگلیسی کوچک، اعداد و خط تیره"
                  className="ltr text-left"
                  dir="ltr"
                />
                <div className="flex gap-4">
                  <Button onClick={handleCreateStore} loading={saving}>
                    ایجاد فروشگاه
                  </Button>
                  {currentStore && (
                    <Button variant="outline" onClick={() => setIsCreatingNew(false)}>
                      انصراف
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Theme Tab */}
      {activeTab === 'theme' && currentStore && (
        <div className="space-y-6">
          {/* Color Selection */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                رنگ اصلی
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                رنگ اصلی فروشگاه که در دکمه‌ها و عناصر مهم استفاده می‌شود
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setStoreForm({ ...storeForm, primaryColor: color.value })}
                    className={cn(
                      'w-12 h-12 rounded-xl transition-transform hover:scale-110 flex items-center justify-center',
                      storeForm.primaryColor === color.value && 'ring-2 ring-offset-2 ring-gray-400'
                    )}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  >
                    {storeForm.primaryColor === color.value && (
                      <Check className="h-6 w-6 text-white" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <Input
                  label="رنگ دلخواه (هگز)"
                  placeholder="#3b82f6"
                  value={storeForm.primaryColor}
                  onChange={(e) => setStoreForm({ ...storeForm, primaryColor: e.target.value })}
                  className="max-w-xs ltr text-left"
                  dir="ltr"
                />
              </div>
            </CardContent>
          </Card>

          {/* Theme Selection */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                تم پیش‌فرض فروشگاه
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                تم پیش‌فرضی که کاربران هنگام ورود به فروشگاه می‌بینند
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <button
                  onClick={() => setStoreForm({ ...storeForm, theme: 'light' })}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    storeForm.theme === 'light'
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  )}
                >
                  <div className="w-full h-24 bg-white rounded-lg shadow-sm mb-3 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white">تم روشن</p>
                </button>
                <button
                  onClick={() => setStoreForm({ ...storeForm, theme: 'dark' })}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    storeForm.theme === 'dark'
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  )}
                >
                  <div className="w-full h-24 bg-gray-800 rounded-lg shadow-sm mb-3 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-gray-600"></div>
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white">تم تیره</p>
                </button>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSaveStore} loading={saving}>
            ذخیره تغییرات
          </Button>
        </div>
      )}

      {/* Team Tab */}
      {activeTab === 'team' && currentStore && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  مدیریت تیم
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  اعضای تیم را اضافه کنید تا به فروشگاه دسترسی داشته باشند
                </p>
              </div>
              <Link href="/panel/settings/team">
                <Button icon={<ArrowLeft className="h-4 w-4" />}>
                  مدیریت تیم
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
