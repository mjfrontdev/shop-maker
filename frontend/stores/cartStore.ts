import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  productId: string;
  title: string;
  price: number;
  image: string | null;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  storeSlug: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>, storeSlug: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemsCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      storeSlug: null,
      addItem: (item, storeSlug) => {
        const { items, storeSlug: currentStoreSlug } = get();
        
        // Clear cart if adding from different store
        if (currentStoreSlug && currentStoreSlug !== storeSlug) {
          set({ items: [{ ...item, quantity: 1 }], storeSlug });
          return;
        }

        const existingItem = items.find((i) => i.productId === item.productId);
        
        if (existingItem) {
          set({
            items: items.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
            storeSlug,
          });
        } else {
          set({
            items: [...items, { ...item, quantity: 1 }],
            storeSlug,
          });
        }
      },
      removeItem: (productId) => {
        const { items } = get();
        const newItems = items.filter((i) => i.productId !== productId);
        set({ 
          items: newItems,
          storeSlug: newItems.length === 0 ? null : get().storeSlug,
        });
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ items: [], storeSlug: null }),
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
      getItemsCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
