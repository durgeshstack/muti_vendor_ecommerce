import { LucideProps } from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";

export interface Shop {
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
  created_at: string;
  updated_at: string;
}

export  interface ShopLogoFilesState {
  logo_small: File | null;
  logo_medium: File | null;
  logo_large: File | null;
}

export interface SidebarItem {
    id: string;
    name: string;
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
    subItems?: {
      id: string;
      name: string;
    }[];
}