import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, Sale } from '../types';

const STORAGE_KEY_URL = 'erp_supabase_url';
const STORAGE_KEY_KEY = 'erp_supabase_key';

export const DEFAULT_SUPABASE_SQL = `-- SCRIPT DE CRIAÇÃO DAS TABELAS NO SUPABASE
-- Copie e cole este script no SQL Editor do seu projeto Supabase

-- 1. Tabela de Produtos / Estoque
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Vendas
CREATE TABLE IF NOT EXISTS public.sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Habilitar RLS (Row Level Security) e permitir acesso para o ERP Didático
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access to products" ON public.products;
CREATE POLICY "Allow all access to products" ON public.products
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all access to sales" ON public.sales;
CREATE POLICY "Allow all access to sales" ON public.sales
    FOR ALL USING (true) WITH CHECK (true);
`;

export function getSupabaseCredentials(): { url: string; anonKey: string } {
  const envUrl = ((import.meta as any).env?.VITE_SUPABASE_URL || '').trim();
  const envKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim();

  const localUrl = (localStorage.getItem(STORAGE_KEY_URL) || '').trim();
  const localKey = (localStorage.getItem(STORAGE_KEY_KEY) || '').trim();

  const url = localUrl || envUrl;
  const anonKey = localKey || envKey;

  return { url, anonKey };
}

export function saveSupabaseCredentials(url: string, anonKey: string) {
  localStorage.setItem(STORAGE_KEY_URL, url.trim());
  localStorage.setItem(STORAGE_KEY_KEY, anonKey.trim());
  currentClient = null; // reset client
}

export function clearSupabaseCredentials() {
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_KEY);
  currentClient = null;
}

let currentClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseCredentials();

  if (!url || !anonKey || url === 'https://your-project.supabase.co') {
    return null;
  }

  if (!currentClient) {
    try {
      currentClient = createClient(url, anonKey);
    } catch (err) {
      console.error('Erro ao inicializar cliente Supabase:', err);
      return null;
    }
  }

  return currentClient;
}

export async function checkConnection(): Promise<{ ok: boolean; message: string; tableProducts?: boolean; tableSales?: boolean }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      message: 'Supabase não configurado. Por favor, informe a URL e a Anon Key nas configurações.'
    };
  }

  try {
    // Check products table
    const { error: prodError } = await client.from('products').select('id').limit(1);
    if (prodError) {
      return {
        ok: false,
        message: `Tabela 'products' não encontrada ou sem permissão: ${prodError.message}. Execute o script SQL no Supabase.`,
        tableProducts: false
      };
    }

    // Check sales table
    const { error: saleError } = await client.from('sales').select('id').limit(1);
    if (saleError) {
      return {
        ok: false,
        message: `Tabela 'sales' não encontrada ou sem permissão: ${saleError.message}. Execute o script SQL no Supabase.`,
        tableProducts: true,
        tableSales: false
      };
    }

    return {
      ok: true,
      message: 'Conexão com o Supabase estabelecida com sucesso!',
      tableProducts: true,
      tableSales: true
    };
  } catch (err: any) {
    return {
      ok: false,
      message: `Falha na conexão: ${err.message || 'Erro desconhecido'}`
    };
  }
}

// ===================== CRUD PRODUTOS =====================

export async function fetchProducts(): Promise<Product[]> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  const { data, error } = await client
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao buscar produtos: ${error.message}`);
  }

  return (data || []).map((item) => ({
    id: item.id,
    name: item.name,
    price: Number(item.price),
    stock_quantity: Number(item.stock_quantity),
    created_at: item.created_at,
    updated_at: item.updated_at
  }));
}

export async function insertProduct(product: { name: string; price: number; stock_quantity: number }): Promise<Product> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  const { data, error } = await client
    .from('products')
    .insert([
      {
        name: product.name.trim(),
        price: product.price,
        stock_quantity: product.stock_quantity
      }
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Erro ao cadastrar produto: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    price: Number(data.price),
    stock_quantity: Number(data.stock_quantity),
    created_at: data.created_at,
    updated_at: data.updated_at
  };
}

export async function updateProduct(id: string, product: { name: string; price: number; stock_quantity: number }): Promise<Product> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  const { data, error } = await client
    .from('products')
    .update({
      name: product.name.trim(),
      price: product.price,
      stock_quantity: product.stock_quantity,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Erro ao atualizar produto: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    price: Number(data.price),
    stock_quantity: Number(data.stock_quantity),
    created_at: data.created_at,
    updated_at: data.updated_at
  };
}

export async function deleteProduct(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  const { error } = await client
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Erro ao excluir produto: ${error.message}`);
  }
}

// ===================== CRUD VENDAS =====================

export async function fetchSales(): Promise<Sale[]> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  const { data, error } = await client
    .from('sales')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao buscar vendas: ${error.message}`);
  }

  return (data || []).map((item) => ({
    id: item.id,
    product_id: item.product_id,
    product_name: item.product_name,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    total_price: Number(item.total_price),
    created_at: item.created_at
  }));
}

export async function registerSale(
  productId: string,
  productName: string,
  quantity: number,
  unitPrice: number
): Promise<{ sale: Sale; remainingStock: number }> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase não conectado. Configure as credenciais.');
  }

  // 1. Obter o produto atual para verificar estoque
  const { data: prodData, error: prodErr } = await client
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();

  if (prodErr || !prodData) {
    throw new Error(`Produto não encontrado no banco de dados.`);
  }

  const currentStock = Number(prodData.stock_quantity);
  if (currentStock < quantity) {
    throw new Error(`Estoque insuficiente! Estoque atual: ${currentStock}, Quantidade solicitada: ${quantity}`);
  }

  const newStock = currentStock - quantity;
  const totalPrice = Number((unitPrice * quantity).toFixed(2));

  // 2. Atualizar o estoque na tabela products
  const { error: updateErr } = await client
    .from('products')
    .update({
      stock_quantity: newStock,
      updated_at: new Date().toISOString()
    })
    .eq('id', productId);

  if (updateErr) {
    throw new Error(`Erro ao atualizar estoque do produto: ${updateErr.message}`);
  }

  // 3. Registrar a venda na tabela sales
  const { data: saleData, error: saleErr } = await client
    .from('sales')
    .insert([
      {
        product_id: productId,
        product_name: productName,
        quantity: quantity,
        unit_price: unitPrice,
        total_price: totalPrice
      }
    ])
    .select()
    .single();

  if (saleErr) {
    throw new Error(`Erro ao gravar venda: ${saleErr.message}`);
  }

  return {
    sale: {
      id: saleData.id,
      product_id: saleData.product_id,
      product_name: saleData.product_name,
      quantity: Number(saleData.quantity),
      unit_price: Number(saleData.unit_price),
      total_price: Number(saleData.total_price),
      created_at: saleData.created_at
    },
    remainingStock: newStock
  };
}
