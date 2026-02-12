'use client';

import { useEffect, useState } from 'react';
import { useStoreStore } from '@/stores/storeStore';
import { billingApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import {
  CreditCard,
  Check,
  Crown,
  Zap,
  Building2,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  duration: number;
  storesLimit: number;
  productsLimit: number;
  pagesLimit: number;
  features: string;
}

interface Subscription {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  plan: Plan;
}

interface Limits {
  stores: { used: number; limit: number; remaining: number };
  products: { used: number; limit: number; remaining: number };
  pages: { used: number; limit: number; remaining: number };
}

export default function BillingPage() {
  const { currentStore } = useStoreStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<{ subscription: Subscription | null; plan: Plan; isActive: boolean } | null>(null);
  const [limits, setLimits] = useState<Limits | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [plansRes, subRes, limitsRes] = await Promise.all([
        billingApi.getPlans(),
        billingApi.getSubscription(),
        billingApi.getLimits(),
      ]);
      setPlans(plansRes.data);
      setSubscription(subRes.data);
      setLimits(limitsRes.data);
    } catch (error) {
      console.error('Error fetching billing data:', error);
      toast.error('خطا در دریافت اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planId: string) => {
    setUpgrading(planId);
    try {
      await billingApi.upgradePlan(planId);
      toast.success('اشتراک با موفقیت فعال شد!');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ارتقای پلن');
    } finally {
      setUpgrading(null);
    }
  };

  const getPlanIcon = (nameEn: string) => {
    switch (nameEn) {
      case 'Free':
        return Zap;
      case 'Pro':
        return Crown;
      case 'Enterprise':
        return Building2;
      default:
        return CreditCard;
    }
  };

  const getPlanColor = (nameEn: string) => {
    switch (nameEn) {
      case 'Free':
        return 'bg-gray-500';
      case 'Pro':
        return 'bg-purple-500';
      case 'Enterprise':
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fa-IR');
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  const currentPlan = subscription?.plan;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          مدیریت اشتراک
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          پلن فعلی، محدودیت‌ها و ارتقای اشتراک
        </p>
      </div>

      {/* Current Plan */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            پلن فعلی
          </h2>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${getPlanColor(currentPlan?.nameEn || '')} rounded-xl flex items-center justify-center`}>
                {(() => {
                  const Icon = getPlanIcon(currentPlan?.nameEn || '');
                  return <Icon className="h-8 w-8 text-white" />;
                })()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {currentPlan?.name}
                </h3>
                <p className="text-gray-500">
                  {currentPlan?.price === 0 ? 'رایگان' : `${formatPrice(currentPlan?.price || 0)} / ماه`}
                </p>
              </div>
            </div>

            {subscription?.subscription && (
              <div className="flex items-center gap-4">
                <div className="text-left">
                  <p className="text-sm text-gray-500">تاریخ انقضا</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(subscription.subscription.endDate)}
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-sm text-gray-500">روز باقیمانده</p>
                  <p className="font-bold text-lg text-primary-600">
                    {getDaysRemaining(subscription.subscription.endDate).toLocaleString('fa-IR')} روز
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Usage Limits */}
      {limits && (
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              میزان استفاده
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">فروشگاه‌ها</span>
                  <span className="font-medium">
                    {limits.stores.used.toLocaleString('fa-IR')} از {limits.stores.limit.toLocaleString('fa-IR')}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${(limits.stores.used / limits.stores.limit) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">محصولات</span>
                  <span className="font-medium">
                    {limits.products.used.toLocaleString('fa-IR')} از {limits.products.limit.toLocaleString('fa-IR')}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${(limits.products.used / limits.products.limit) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">صفحات</span>
                  <span className="font-medium">
                    {limits.pages.used.toLocaleString('fa-IR')} از {limits.pages.limit.toLocaleString('fa-IR')}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all"
                    style={{ width: `${(limits.pages.used / limits.pages.limit) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Plans */}
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
        پلن‌های اشتراک
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrentPlan = currentPlan?.id === plan.id;
          const features = JSON.parse(plan.features);
          const Icon = getPlanIcon(plan.nameEn);

          return (
            <Card
              key={plan.id}
              className={`relative ${isCurrentPlan ? 'ring-2 ring-primary-500' : ''}`}
            >
              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <Badge variant="success">پلن فعلی</Badge>
                </div>
              )}
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 ${getPlanColor(plan.nameEn)} rounded-xl flex items-center justify-center`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                    <p className="text-sm text-gray-500">{plan.nameEn}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {plan.price === 0 ? 'رایگان' : formatPrice(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-gray-500 text-sm"> / ماهانه</span>
                  )}
                </div>

                <ul className="space-y-3 mb-6">
                  {features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={isCurrentPlan ? 'outline' : 'primary'}
                  className="w-full"
                  disabled={isCurrentPlan || upgrading !== null}
                  loading={upgrading === plan.id}
                  onClick={() => handleUpgrade(plan.id)}
                >
                  {isCurrentPlan ? 'پلن فعلی' : plan.price === 0 ? 'شروع رایگان' : 'ارتقا'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
