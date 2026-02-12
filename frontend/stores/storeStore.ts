import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Store {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  primaryColor: string;
  theme: string;
}

interface StoreState {
  currentStore: Store | null;
  myStores: Store[];
  setCurrentStore: (store: Store | null) => void;
  setMyStores: (stores: Store[]) => void;
  clearStores: () => void;
}

export const useStoreStore = create<StoreState>()(
  persist(
    (set) => ({
      currentStore: null,
      myStores: [],
      setCurrentStore: (store) => set({ currentStore: store }),
      setMyStores: (stores) => set({ myStores: stores }),
      clearStores: () => set({ currentStore: null, myStores: [] }),
    }),
    {
      name: 'store-storage',
    }
  )
);
