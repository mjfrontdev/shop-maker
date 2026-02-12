'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useStoreStore } from '@/stores/storeStore';
import { ordersApi } from '@/lib/api';
import { formatPrice, formatDate, getStatusLabel, getStatusColor } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { ShoppingCart, Package, User, Phone, MapPin, ChevronDown } from 'lucide-react';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    title: string;
    image: string | null;
  };
}

interface Order {
  id: string;
  status: string;
  total: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  createdAt: string;
  items: OrderItem[];
}

const statusOptions = [
  { value: 'pending', label: 'در انتظار پرداخت' },
  { value: 'paid', label: 'پرداخت شده' },
  { value: 'processing', label: 'در حال پردازش' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل داده شده' },
  { value: 'completed', label: 'تکمیل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

export default function OrdersPage() {
  const { currentStore } = useStoreStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentStore) {
        setLoading(false);
        return;
      }

      try {
        const response = await ordersApi.getByStoreId(currentStore.id);
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast.error('خطا در بارگذاری سفارشات');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentStore]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const response = await ordersApi.updateStatus(orderId, newStatus);
      setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      toast.success('وضعیت سفارش بروزرسانی شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در بروزرسانی وضعیت');
    } finally {
      setStatusMenuOpen(null);
    }
  };

  if (!currentStore) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="فروشگاهی انتخاب نشده"
        description="لطفاً ابتدا یک فروشگاه انتخاب کنید"
      />
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          سفارشات
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          در این بخش می‌توانید سفارشات فروشگاه خود را مشاهده و مدیریت کنید.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={ShoppingCart}
              title="سفارشی ندارید"
              description="هنوز سفارشی برای فروشگاه شما ثبت نشده است"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-gray-600 dark:text-gray-400">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {order.customerName}
                      </span>
                      <span className="flex items-center gap-1 ltr" dir="ltr">
                        <Phone className="h-4 w-4" />
                        {order.customerPhone}
                      </span>
                      <span>{formatDate(order.createdAt)}</span>
                    </div>
                  </div>

                  {/* Order Total & Actions */}
                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <p className="text-sm text-gray-600 dark:text-gray-400">مبلغ کل</p>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatPrice(order.total)}
                      </p>
                    </div>

                    {/* Status Dropdown */}
                    <div className="relative">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setStatusMenuOpen(statusMenuOpen === order.id ? null : order.id)}
                      >
                        تغییر وضعیت
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      {statusMenuOpen === order.id && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                          {statusOptions.map((option) => (
                            <button
                              key={option.value}
                              onClick={() => handleStatusChange(order.id, option.value)}
                              className={`w-full text-right px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg ${
                                order.status === option.value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : ''
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      جزئیات
                    </Button>
                  </div>
                </div>

                {/* Order Items Preview */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex flex-wrap gap-2">
                    {order.items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-1.5"
                      >
                        <Package className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {item.product.title}
                        </span>
                        <span className="text-xs text-gray-500">×{item.quantity}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <span className="text-sm text-gray-500">
                        و {order.items.length - 3} محصول دیگر...
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`جزئیات سفارش #${selectedOrder?.id.slice(0, 8).toUpperCase()}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Customer Info */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                اطلاعات خریدار
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">نام:</span>
                  <span className="text-gray-900 dark:text-white">{selectedOrder.customerName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">شماره تماس:</span>
                  <span className="text-gray-900 dark:text-white ltr" dir="ltr">
                    {selectedOrder.customerPhone}
                  </span>
                </div>
                {selectedOrder.customerAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                    <span className="text-gray-600 dark:text-gray-400">آدرس:</span>
                    <span className="text-gray-900 dark:text-white">{selectedOrder.customerAddress}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                اقلام سفارش
              </h4>
              <div className="space-y-3">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
                        <Package className="h-5 w-5 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.product.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.quantity} عدد × {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <span className="font-semibold text-gray-900 dark:text-white">مجموع:</span>
              <span className="text-xl font-bold text-primary-600">
                {formatPrice(selectedOrder.total)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
