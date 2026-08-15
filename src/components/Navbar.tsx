import { ActiveTab } from '../types';
import { 
  Package, 
  ShoppingCart, 
  LayoutDashboard, 
  Database, 
  CheckCircle2, 
  AlertCircle,
  Settings
} from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isConnected: boolean;
  onOpenSetup: () => void;
  productsCount: number;
  salesCount: number;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  isConnected,
  onOpenSetup,
  productsCount,
  salesCount
}: NavbarProps) {
  return (
    <header id="main-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Title */}
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-sm">
              E
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">ERP Didático</span>
                <span className="text-xs bg-slate-800 text-slate-300 font-medium px-2 py-0.5 rounded border border-slate-700">
                  3 Módulos
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Produtos/Estoque • Vendas • Dashboard
              </p>
            </div>
          </div>

          {/* Module Navigation Tabs */}
          <nav id="module-navigation" className="flex items-center space-x-1 sm:space-x-2">
            <button
              id="tab-btn-products"
              onClick={() => setActiveTab('products')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'products'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span className="hidden md:inline">1. Produtos / Estoque</span>
              <span className="md:hidden">Estoque</span>
              {productsCount > 0 && (
                <span className={`text-xs px-1.5 py-0.2 rounded-full ${
                  activeTab === 'products' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-800 text-slate-300'
                }`}>
                  {productsCount}
                </span>
              )}
            </button>

            <button
              id="tab-btn-sales"
              onClick={() => setActiveTab('sales')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'sales'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden md:inline">2. Vendas</span>
              <span className="md:hidden">Vendas</span>
              {salesCount > 0 && (
                <span className={`text-xs px-1.5 py-0.2 rounded-full ${
                  activeTab === 'sales' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-800 text-slate-300'
                }`}>
                  {salesCount}
                </span>
              )}
            </button>

            <button
              id="tab-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden md:inline">3. Dashboard</span>
              <span className="md:hidden">Dashboard</span>
            </button>
          </nav>

          {/* Supabase Status / Configuration Button */}
          <div className="flex items-center space-x-2">
            <button
              id="supabase-status-btn"
              onClick={onOpenSetup}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                isConnected
                  ? 'bg-slate-800 border-emerald-500/40 text-emerald-400 hover:bg-slate-700'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
              }`}
              title="Configurar Conexão com o Supabase"
            >
              <Database className="w-3.5 h-3.5" />
              {isConnected ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Supabase Ativo</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Conectar Supabase</span>
                </>
              )}
              <Settings className="w-3 h-3 ml-0.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
