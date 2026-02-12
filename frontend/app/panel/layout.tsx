'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { useStoreStore } from '@/stores/storeStore';
import { storesApi } from '@/lib/api';
import { useTheme } from '@/components/providers/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { LoadingPage } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Store,
  ChevronDown,
  ExternalLink,
  FileText,
  CreditCard,
  Image,
} from 'lucide-react';

const menuItems = [
  { href: '/panel', icon: LayoutDashboard, label: 'داشبورد' },
  { href: '/panel/products', icon: Package, label: 'محصولات' },
  { href: '/panel/orders', icon: ShoppingCart, label: 'سفارشات' },
  { href: '/panel/content', icon: FileText, label: 'محتوا' },
  { href: '/panel/billing', icon: CreditCard, label: 'اشتراک' },
  { href: '/panel/settings', icon: Settings, label: 'تنظیمات' },
  { href: '/panel/guide', icon: HelpCircle, label: 'راهنما' },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout, _hasHydrated } = useAuthStore();
  const { currentStore, myStores, setCurrentStore, setMyStores, clearStores } = useStoreStore();
  const { theme, toggleTheme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);

  useEffect(() => {
    // Wait for store to hydrate from localStorage
    if (!_hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    const fetchStores = async () => {
      try {
        const response = await storesApi.getMyStores();
        setMyStores(response.data);
        if (response.data.length > 0 && !currentStore) {
          setCurrentStore(response.data[0]);
        }
      } catch (error) {
        console.error('Error fetching stores:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, [_hasHydrated, isAuthenticated, router, setMyStores, setCurrentStore, currentStore]);

  const handleLogout = () => {
    logout();
    clearStores();
    router.push('/');
  };

  const handleStoreChange = (store: any) => {
    setCurrentStore(store);
    setStoreMenuOpen(false);
  };

  if (!_hasHydrated || loading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16">
        <div className="flex items-center justify-between px-4 h-full">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </button>
          <span className="font-bold text-gray-900 dark:text-white">پنل مدیریت</span>
          <Button variant="ghost" size="sm" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 right-0 z-50 h-full w-64 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 transition-transform duration-300',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                  <Store className="h-6 w-6 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white">فروشگاه‌ساز</span>
              </Link>
              <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Store Selector */}
          {myStores.length > 0 && (
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="relative">
                <button
                  onClick={() => setStoreMenuOpen(!storeMenuOpen)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: currentStore?.primaryColor || '#3b82f6' }}
                    >
                      {currentStore?.name?.charAt(0) || 'S'}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white truncate max-w-[120px]">
                      {currentStore?.name || 'انتخاب فروشگاه'}
                    </span>
                  </div>
                  <ChevronDown className={cn('h-4 w-4 transition-transform', storeMenuOpen && 'rotate-180')} />
                </button>

                {storeMenuOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                    {myStores.map((store) => (
                      <button
                        key={store.id}
                        onClick={() => handleStoreChange(store)}
                        className={cn(
                          'w-full flex items-center gap-2 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg',
                          currentStore?.id === store.id && 'bg-primary-50 dark:bg-primary-900/20'
                        )}
                      >
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: store.primaryColor }}
                        >
                          {store.name.charAt(0)}
                        </div>
                        <span className="text-gray-900 dark:text-white">{store.name}</span>
                      </button>
                    ))}
                    <Link
                      href="/panel/settings?tab=store"
                      className="block w-full text-center p-3 text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-700 border-t border-gray-200 dark:border-gray-700 rounded-b-lg"
                    >
                      + ایجاد فروشگاه جدید
                    </Link>
                  </div>
                )}
              </div>

              {currentStore && (
                <Link
                  href={`/store/${currentStore.slug}`}
                  target="_blank"
                  className="flex items-center gap-1 text-sm text-primary-600 mt-2 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  مشاهده فروشگاه
                </Link>
              )}
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                        isActive
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 ltr" dir="ltr">
                    {user?.email}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={handleLogout}
              icon={<LogOut className="h-4 w-4" />}
            >
              خروج
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:mr-64 min-h-screen pt-16 lg:pt-0">
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
