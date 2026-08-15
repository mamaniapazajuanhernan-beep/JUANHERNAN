export interface Product {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  created_at: string;
  updated_at?: string;
}

export interface Sale {
  id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export type ActiveTab = 'products' | 'sales' | 'dashboard';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
