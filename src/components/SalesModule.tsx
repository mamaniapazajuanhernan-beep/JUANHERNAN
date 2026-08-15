import { useState, useMemo, type FormEvent } from 'react';
import { Product, Sale } from '../types';
import { 
  ShoppingCart, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Receipt, 
  Search, 
  RefreshCw,
  ShoppingBag,
  Layers,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SalesModuleProps {
  products: Product[];
  sales: Sale[];
  isLoading: boolean;
  onRecordSale: (productId: string, productName: string, quantity: number, unitPrice: number) => Promise<void>;
  onRefresh: () => Promise<void>;
}

export default function SalesModule({
  products,
  sales,
  isLoading,
  onRecordSale,
  onRefresh
}: SalesModuleProps) {
  // Sale registration state
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSaleSuccess, setLastSaleSuccess] = useState<Sale | null>(null);

  // Search in sales history
  const [searchTerm, setSearchTerm] = useState('');

  // Selected product object
  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  // Automatic calculation of sale total
  const calculatedTotal = useMemo(() => {
    if (!selectedProduct || quantity <= 0) return 0;
    return Number((selectedProduct.price * quantity).toFixed(2));
  }, [selectedProduct, quantity]);

  const maxStock = selectedProduct ? selectedProduct.stock_quantity : 0;
  const isOutOfStock = selectedProduct ? selectedProduct.stock_quantity <= 0 : false;
  const isQuantityValid = quantity > 0 && (!selectedProduct || quantity <= maxStock);

  const handleSubmitSale = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLastSaleSuccess(null);

    if (!selectedProduct) {
      setErrorMessage('Por favor, selecione um produto para realizar a venda.');
      return;
    }

    if (selectedProduct.stock_quantity <= 0) {
      setErrorMessage('Este produto está sem estoque disponível.');
      return;
    }

    if (quantity <= 0 || quantity > selectedProduct.stock_quantity) {
      setErrorMessage(`Quantidade inválida. O estoque disponível é de ${selectedProduct.stock_quantity} unidades.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await onRecordSale(
        selectedProduct.id,
        selectedProduct.name,
        quantity,
        selectedProduct.price
      );

      // Trigger celebratory confetti for didactic UX
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch {}

      setLastSaleSuccess({
        id: 'new',
        product_id: selectedProduct.id,
        product_name: selectedProduct.name,
        quantity: quantity,
        unit_price: selectedProduct.price,
        total_price: calculatedTotal,
        created_at: new Date().toISOString()
      });

      // Reset selection or adjust
      setQuantity(1);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao registrar venda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSales = sales.filter((s) =>
    s.product_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="sales-module-container" className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Módulo 2
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Vendas</h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Registre saídas de mercadorias. O valor é calculado automaticamente e o estoque é atualizado em tempo real.
          </p>
        </div>

        <button
          id="refresh-sales-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Atualizar Dados</span>
        </button>
      </div>

      {/* Main Grid: Form on Left, Recent Sales on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Register Sale Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">Registrar Nova Venda</h2>
              <p className="text-xs text-slate-500">Selecione o produto e a quantidade</p>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start space-x-2 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {lastSaleSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-900">
              <div className="flex items-center justify-between font-bold text-emerald-800">
                <span className="flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Venda Gravada no Supabase!</span>
                </span>
                <Sparkles className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-[11px] text-emerald-700">
                Venda de <strong>{lastSaleSuccess.quantity}x {lastSaleSuccess.product_name}</strong> finalizada. 
                Estoque do produto decrementado automaticamente.
              </p>
              <div className="pt-2 border-t border-emerald-200 flex justify-between font-semibold">
                <span>Total da Venda:</span>
                <span className="text-sm text-emerald-900">R$ {lastSaleSuccess.total_price.toFixed(2)}</span>
              </div>
            </div>
          )}

          {products.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-2">
              <Layers className="w-8 h-8 mx-auto text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-800">Nenhum produto em estoque</h3>
              <p className="text-xs text-slate-500">
                Você precisa cadastrar produtos no Módulo 1 (Produtos/Estoque) antes de registrar uma venda.
              </p>
            </div>
          ) : (
            <form id="record-sale-form" onSubmit={handleSubmitSale} className="space-y-4">
              {/* Product Selection */}
              <div>
                <label htmlFor="select-product" className="block text-xs font-semibold text-slate-700 mb-1">
                  Selecione o Produto *
                </label>
                <select
                  id="select-product"
                  required
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    setQuantity(1);
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden bg-white"
                >
                  <option value="">-- Escolha um produto --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.stock_quantity <= 0}>
                      {p.name} — R$ {p.price.toFixed(2)} ({p.stock_quantity <= 0 ? 'Sem estoque' : `${p.stock_quantity} un disponíveis`})
                    </option>
                  ))}
                </select>
              </div>

              {/* Live Info Card for Selected Product */}
              {selectedProduct && (
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Preço Unitário:</span>
                    <span className="font-bold text-slate-900">R$ {selectedProduct.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Estoque Disponível:</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        selectedProduct.stock_quantity === 0
                          ? 'bg-rose-100 text-rose-800'
                          : selectedProduct.stock_quantity < 5
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {selectedProduct.stock_quantity} unidades
                    </span>
                  </div>

                  {/* Stock impact simulation */}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Estoque após esta venda:</span>
                    <span className="font-semibold text-slate-700">
                      {Math.max(0, selectedProduct.stock_quantity - quantity)} unidades
                    </span>
                  </div>
                </div>
              )}

              {/* Quantity Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="sale-quantity-input" className="block text-xs font-semibold text-slate-700">
                    Quantidade a Vender *
                  </label>
                  {selectedProduct && selectedProduct.stock_quantity > 0 && (
                    <button
                      type="button"
                      onClick={() => setQuantity(selectedProduct.stock_quantity)}
                      className="text-[11px] text-emerald-700 font-semibold hover:underline"
                    >
                      Vender todo o estoque ({selectedProduct.stock_quantity})
                    </button>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    id="sale-quantity-input"
                    type="number"
                    min="1"
                    max={maxStock || 1}
                    required
                    disabled={!selectedProduct || isOutOfStock}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden font-bold"
                  />
                  <div className="flex space-x-1">
                    <button
                      type="button"
                      disabled={!selectedProduct || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 disabled:opacity-40"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      disabled={!selectedProduct || quantity >= maxStock}
                      onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                      className="px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 disabled:opacity-40"
                    >
                      +1
                    </button>
                  </div>
                </div>

                {selectedProduct && quantity > maxStock && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">
                    A quantidade solicitada excede o estoque disponível ({maxStock} un).
                  </p>
                )}
              </div>

              {/* Automatic Total Calculation Display */}
              <div className="p-4 bg-slate-900 text-white rounded-xl space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Cálculo Automático:</span>
                  <span>{quantity} x R$ {selectedProduct ? selectedProduct.price.toFixed(2) : '0,00'}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold text-slate-200">Valor Total da Venda:</span>
                  <span className="text-xl font-extrabold text-emerald-400">
                    R$ {calculatedTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="submit-sale-btn"
                type="submit"
                disabled={!selectedProduct || isOutOfStock || !isQuantityValid || isSubmitting}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-lg text-sm shadow-xs transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Gravando Venda no Supabase...'
                    : isOutOfStock
                    ? 'Produto Sem Estoque'
                    : 'Confirmar e Registrar Venda'}
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </form>
          )}
        </div>

        {/* Right: Sales History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-bold text-slate-900 text-base">Histórico de Vendas</h2>
                <p className="text-xs text-slate-500">
                  {sales.length} {sales.length === 1 ? 'venda registrada' : 'vendas registradas'}
                </p>
              </div>

              {/* Search */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="search-sales-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por produto..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>
            </div>

            {isLoading && sales.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600 mb-2" />
                <p className="text-sm">Carregando histórico do banco...</p>
              </div>
            ) : sales.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-lg p-6">
                <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <h3 className="text-sm font-semibold text-slate-700">Nenhuma venda realizada ainda</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Registre a primeira venda utilizando o formulário ao lado para atualizar os relatórios.
                </p>
              </div>
            ) : filteredSales.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Nenhuma venda encontrada para "{searchTerm}".
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table id="sales-table" className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Data / Hora</th>
                      <th className="px-3 py-2.5">Produto</th>
                      <th className="px-3 py-2.5 text-center">Qtd.</th>
                      <th className="px-3 py-2.5 text-right">Preço Unit.</th>
                      <th className="px-3 py-2.5 text-right font-bold text-slate-900">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredSales.map((sale) => {
                      const dateFormatted = new Date(sale.created_at).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      return (
                        <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3 py-3 text-slate-500 text-[11px] whitespace-nowrap">
                            {dateFormatted}
                          </td>
                          <td className="px-3 py-3 font-semibold text-slate-900">
                            {sale.product_name}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-bold">
                              {sale.quantity}
                            </span>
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
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
