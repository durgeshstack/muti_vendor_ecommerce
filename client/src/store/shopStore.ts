import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ShopState {
  id: number;
  shop_name: string;
  address: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  logo_small: string;
  logo_medium: string;
  logo_large: string;
  domain: string | null;
  subdomain: string | null;
}

interface ShopStore {
  shopData: ShopState | null;
  setShopData: (shop: ShopState) => void;
  clearShopData: () => void;
}

export const useShopStore = create<ShopStore>()(
  persist(
    (set) => ({
      shopData: null,
      setShopData: (shopData) => set({ shopData }),
      clearShopData: () => set({ shopData: null }),
    }),
    {
      name: 'shop-storage',
    }
  )
);
