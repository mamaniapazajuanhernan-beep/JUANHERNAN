import { useState, useMemo } from 'react';
import { Product, Sale } from '../types';
import { 
  Package, 
  DollarSign, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle, 
  Layers, 
  Calendar, 
  Search, 
  Download, 
  FileText,
  RefreshCw,
  BarChart3,
  Award
} from 'lucide-react';

interface DashboardModuleProps {
  products: Product[];
  sales: Sale[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
  onNavigateToProducts: () => void;
  onNavigateToSales: () => void;
}

export default function DashboardModule({
  products,
  sales,
  isLoading,
  onRefresh,
  onNavigateToProducts,
  onNavigateToSales
}: DashboardModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');

  // Calculations for KPI cards
  const totalStockItems = useMemo(() => {
    return products.reduce((acc, p) => acc + (p.stock_quantity || 0), 0);
  }, [products]);

  const totalSalesRevenue = useMemo(() => {
    return sales.reduce((acc, s) => acc + (s.total_price || 0), 0);
  }, [sales]);

  const totalSalesCount = sales.length;

  const totalInventoryValue = useMemo(() => {
    return products.reduce((acc, p) => acc + (p.stock_quantity * p.price), 0);
  }, [products]);

  const averageTicket = useMemo(() => {
    if (totalSalesCount === 0) return 0;
    return totalSalesRevenue / totalSalesCount;
  }, [totalSalesRevenue, totalSalesCount]);

  // Product sales rankings
  const topSellingProduct = useMemo(() => {
    if (sales.length === 0) return null;
    const map: Record<string, { name: string; quantity: number; revenue: number }> = {};
    sales.forEach((s) => {
      if (!map[s.product_name]) {
        map[s.product_name] = { name: s.product_name, quantity: 0, revenue: 0 };
      }
      map[s.product_name].quantity += s.quantity;
      map[s.product_name].revenue += s.total_price;
    });

    const sorted = Object.values(map).sort((a, b) => b.quantity - a.quantity);
    return sorted[0] || null;
  }, [sales]);

  // Low stock products count
  const lowStockCount = useMemo(() => {
    return products.filter((p) => p.stock_quantity < 5).length;
  }, [products]);

  // Filtered sales for simple report table
  const filteredSales = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = startOfToday - 7 * 24 * 60 * 60 * 1000;

    return sales.filter((sale) => {
      const matchesSearch = sale.product_name.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (dateFilter === 'today') {
        const saleTime = new Date(sale.created_at).getTime();
        return saleTime >= startOfToday;
      }
      if (dateFilter === 'week') {
        const saleTime = new Date(sale.created_at).getTime();
        return saleTime >= startOfWeek;
      }
      return true;
    });
  }, [sales, searchTerm, dateFilter]);

  // CSV Export for simple report
  const handleExportCSV = () => {
    if (sales.length === 0) return;
    const headers = ['ID', 'Data/Hora', 'Produto', 'Quantidade', 'Preco_Unitario', 'Total'];
    const rows = sales.map((s) => [
      s.id,
      new Date(s.created_at).toLocaleString('pt-BR'),
      `"${s.product_name.replace(/"/g, '""')}"`,
      s.quantity,
      s.unit_price.toFixed(2),
      s.total_price.toFixed(2)
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `relatorio_vendas_erp_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="dashboard-module-container" className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Módulo 3
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Visão consolidada do estoque e relatório analítico de vendas integrados com o Supabase.
          </p>
        </div>

        <button
          id="refresh-dashboard-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Atualizar Dados</span>
        </button>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Itens em Estoque */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Itens em Estoque</p>
            <h3 className="text-2xl font-bold text-slate-900">{totalStockItems} <span className="text-xs font-normal text-slate-500">unidades</span></h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {products.length} {products.length === 1 ? 'produto cadastrado' : 'produtos cadastrados'}
            </p>
          </div>
        </div>

        {/* KPI 2: Valor Total Vendido */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Valor Total Vendido</p>
            <h3 className="text-2xl font-bold text-emerald-700">R$ {totalSalesRevenue.toFixed(2)}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Faturamento acumulado
            </p>
          </div>
        </div>

        {/* KPI 3: Vendas Realizadas */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl border border-violet-100">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Vendas Realizadas</p>
            <h3 className="text-2xl font-bold text-slate-900">{totalSalesCount} <span className="text-xs font-normal text-slate-500">pedidos</span></h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Ticket Médio: R$ {averageTicket.toFixed(2)}
            </p>
          </div>
        </div>

        {/* KPI 4: Valor do Estoque Atual */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Valor Total em Estoque</p>
            <h3 className="text-2xl font-bold text-slate-900">R$ {totalInventoryValue.toFixed(2)}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lowStockCount > 0 ? (
                <span className="text-amber-600 font-semibold">{lowStockCount} com estoque baixo</span>
              ) : (
                'Estoque balanceado'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Secondary Row: Inventory Status & Top Performer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Product Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-900 text-sm">Produto Mais Vendido</h3>
          </div>

          {topSellingProduct ? (
            <div className="p-4 bg-amber-50/60 rounded-lg border border-amber-200/80 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{topSellingProduct.name}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    <strong>{topSellingProduct.quantity}</strong> unidades vendidas
                  </p>
                </div>
                <span className="px-2 py-1 bg-amber-100 text-amber-900 rounded font-bold text-xs">
                  Top 1
                </span>
              </div>
              <div className="pt-2 border-t border-amber-200/60 text-xs font-semibold text-emerald-800 flex justify-between">
                <span>Receita Gerada:</span>
                <span>R$ {topSellingProduct.revenue.toFixed(2)}</span>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400 text-xs">
              Nenhuma venda registrada até o momento.
            </div>
          )}
        </div>

        {/* Stock Breakdown */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Distribuição de Estoque</h3>
            </div>
            <button
              onClick={onNavigateToProducts}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Gerenciar Estoque &rarr;
            </button>
          </div>

          {products.length === 0 ? (
            <div className="py-6 text-center text-slate-400 text-xs">
              Nenhum produto cadastrado no sistema.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {products.map((p) => {
                const maxRef = Math.max(...products.map((x) => x.stock_quantity), 1);
                const percent = Math.min(100, Math.round((p.stock_quantity / maxRef) * 100));

                return (
                  <div key={p.id} className="text-xs space-y-1">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-800 truncate max-w-xs">{p.name}</span>
                      <span className="text-slate-600 font-bold">
                        {p.stock_quantity} un{' '}
                        <span className="text-slate-400 font-normal">
                          (R$ {(p.stock_quantity * p.price).toFixed(2)})
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          p.stock_quantity === 0
                            ? 'bg-rose-500'
                            : p.stock_quantity < 5
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Relatório Simples das Vendas Realizadas */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-slate-900 text-base">Relatório Simples de Vendas</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolidado de todas as saídas registradas no módulo de Vendas.
            </p>
          </div>

          {/* Controls: Search, Date Filter, CSV */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter buttons */}
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
              <button
                onClick={() => setDateFilter('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  dateFilter === 'all' ? 'bg-white shadow-2xs text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setDateFilter('today')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  dateFilter === 'today' ? 'bg-white shadow-2xs text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hoje
              </button>
              <button
                onClick={() => setDateFilter('week')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  dateFilter === 'week' ? 'bg-white shadow-2xs text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Últimos 7 dias
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                id="dashboard-search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar por produto..."
                className="pl-8 pr-3 py-1 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden w-40"
              />
            </div>

            {/* Export CSV button */}
            <button
              id="export-csv-btn"
              onClick={handleExportCSV}
              disabled={sales.length === 0}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 shadow-2xs"
              title="Exportar dados para planilha CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Table of Sales Report */}
        {isLoading && sales.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600 mb-2" />
            <p className="text-sm">Carregando relatório...</p>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-lg p-6">
            <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <h3 className="text-sm font-semibold text-slate-700">Nenhum registro encontrado no relatório</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
              Cadastre produtos e efetue vendas para popular este relatório em tempo real.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="dashboard-report-table" className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Código / ID</th>
                  <th className="px-3 py-2.5">Data e Hora</th>
                  <th className="px-3 py-2.5">Produto Vendido</th>
                  <th className="px-3 py-2.5 text-center">Qtd.</th>
                  <th className="px-3 py-2.5 text-right">Valor Unitário</th>
                  <th className="px-3 py-2.5 text-right font-bold text-slate-900">Total Faturado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredSales.map((sale) => {
                  const dateFormatted = new Date(sale.created_at).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                  });

                  return (
                    <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-3 py-3 text-slate-400 font-mono text-[10px]">
                        {sale.id.slice(0, 8)}...
                      </td>
                      <td className="px-3 py-3 text-slate-600 text-[11px] whitespace-nowrap">
                        {dateFormatted}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-900">
                        {sale.product_name}
                      </td>
                      <td className="px-3 py-3 text-center font-bold text-slate-800">
                        {sale.quantity}
                      </td>
                      <td className="px-3 py-3 text-right text-slate-600">
                        R$ {sale.unit_price.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-emerald-700">
                        R$ {sale.total_price.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-900">
                <tr>
                  <td colSpan={3} className="px-3 py-3 text-right text-slate-600">
                    Total do Filtro ({filteredSales.length} {filteredSales.length === 1 ? 'venda' : 'vendas'}):
                  </td>
                  <td className="px-3 py-3 text-center text-slate-900">
                    {filteredSales.reduce((acc, s) => acc + s.quantity, 0)}
                  </td>
                  <td className="px-3 py-3 text-right text-slate-600">--</td>
                  <td className="px-3 py-3 text-right text-emerald-700 text-sm">
                    R$ {filteredSales.reduce((acc, s) => acc + s.total_price, 0).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
