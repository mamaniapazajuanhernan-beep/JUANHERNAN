import { useState, useEffect, useCallback } from 'react';
import { ActiveTab, Product, Sale } from './types';
import { 
  checkConnection, 
  fetchProducts, 
  fetchSales, 
  insertProduct, 
  updateProduct, 
  deleteProduct, 
  registerSale, 
  getSupabaseCredentials 
} from './lib/supabase';
import Navbar from './components/Navbar';
import ProductsModule from './components/ProductsModule';
import SalesModule from './components/SalesModule';
import DashboardModule from './components/DashboardModule';
import SupabaseSetupModal from './components/SupabaseSetupModal';
import { Database, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSetupOpen, setIsSetupOpen] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const [connectionStatus, setConnectionStatus] = useState<{
    ok: boolean;
    message: string;
    tableProducts?: boolean;
    tableSales?: boolean;
  }>({
    ok: false,
    message: 'Verificando conexão...'
  });

  // Verify connection and load data from Supabase
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setGlobalError(null);

    const conn = await checkConnection();
    setConnectionStatus(conn);

    if (conn.ok) {
      try {
        const [prodList, salesList] = await Promise.all([
          fetchProducts(),
          fetchSales()
        ]);
        setProducts(prodList);
        setSales(salesList);
      } catch (err: any) {
        console.error('Erro ao carregar dados do Supabase:', err);
        setGlobalError(err.message || 'Erro ao carregar dados do Supabase.');
      }
    } else {
      setProducts([]);
      setSales([]);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Actions for Product module
  const handleAddProduct = async (productData: { name: string; price: number; stock_quantity: number }) => {
    const newProd = await insertProduct(productData);
    setProducts((prev) => [newProd, ...prev]);
  };

  const handleUpdateProduct = async (id: string, productData: { name: string; price: number; stock_quantity: number }) => {
    const updated = await updateProduct(id, productData);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const handleDeleteProduct = async (id: string) => {
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // Action for Sales module
  const handleRecordSale = async (
    productId: string,
    productName: string,
    quantity: number,
    unitPrice: number
  ) => {
    const result = await registerSale(productId, productName, quantity, unitPrice);
    
    // Update local sales list
    setSales((prev) => [result.sale, ...prev]);

    // Update product stock immediately
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock_quantity: result.remainingStock } : p
      )
    );
  };

  const credentials = getSupabaseCredentials();
  const isSupabaseConfigured = Boolean(credentials.url && credentials.anonKey && credentials.url !== 'https://your-project.supabase.co');

  return (
    <div id="erp-app-root" className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans">
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={connectionStatus.ok}
        onOpenSetup={() => setIsSetupOpen(true)}
        productsCount={products.length}
        salesCount={sales.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner if Supabase is not connected */}
        {!connectionStatus.ok && (
          <div 
            id="supabase-warning-banner"
            className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold">Supabase não conectado ou tabelas pendentes</h3>
                <p className="text-xs text-amber-700 mt-0.5">
                  {connectionStatus.message || 'Configure as credenciais do Supabase e crie as tabelas com o script SQL para gravar e consultar dados.'}
                </p>
              </div>
            </div>

            <button
              id="open-supabase-setup-banner-btn"
              onClick={() => setIsSetupOpen(true)}
              className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-semibold shrink-0 transition-colors shadow-2xs"
            >
              Configurar Supabase Agora
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {globalError && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start space-x-3 text-xs">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold">Aviso do Sistema: </span>
              {globalError}
            </div>
            <button
              onClick={() => setGlobalError(null)}
              className="font-bold text-rose-700 hover:underline"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Active Module View */}
        {activeTab === 'products' && (
          <ProductsModule
            products={products}
            isLoading={isLoading}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onRefresh={loadData}
          />
        )}

        {activeTab === 'sales' && (
          <SalesModule
            products={products}
            sales={sales}
            isLoading={isLoading}
            onRecordSale={handleRecordSale}
            onRefresh={loadData}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardModule
            products={products}
            sales={sales}
            isLoading={isLoading}
            onRefresh={loadData}
            onNavigateToProducts={() => setActiveTab('products')}
            onNavigateToSales={() => setActiveTab('sales')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>ERP Didático — Sistema 3 Módulos integrado ao Supabase</span>
          <div className="flex items-center space-x-3 text-slate-400">
            <span>Produtos / Estoque</span>
            <span>•</span>
            <span>Vendas</span>
            <span>•</span>
            <span>Dashboard</span>
          </div>
        </div>
      </footer>

      {/* Supabase Configuration Modal */}
      <SupabaseSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        onRefreshConnection={loadData}
        connectionStatus={connectionStatus}
      />
    </div>
  );
}
