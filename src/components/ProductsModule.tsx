import { useState, type FormEvent } from 'react';
import { Product } from '../types';
import { 
  PackagePlus, 
  Search, 
  Edit3, 
  Trash2, 
  AlertCircle, 
  Boxes, 
  DollarSign, 
  X, 
  Check,
  RefreshCw,
  Plus
} from 'lucide-react';

interface ProductsModuleProps {
  products: Product[];
  isLoading: boolean;
  onAddProduct: (product: { name: string; price: number; stock_quantity: number }) => Promise<void>;
  onUpdateProduct: (id: string, product: { name: string; price: number; stock_quantity: number }) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

export default function ProductsModule({
  products,
  isLoading,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onRefresh
}: ProductsModuleProps) {
  // Form states for new product
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  // Edit modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete modal state
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmitNewProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsedPrice = parseFloat(price.replace(',', '.'));
    const parsedStock = parseInt(stock, 10);

    if (!name.trim()) {
      setFormError('Informe o nome do produto.');
      return;
    }

    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setFormError('Informe um preço válido maior ou igual a zero.');
      return;
    }

    if (isNaN(parsedStock) || parsedStock < 0) {
      setFormError('Informe uma quantidade de estoque válida maior ou igual a zero.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddProduct({
        name: name.trim(),
        price: parsedPrice,
        stock_quantity: parsedStock
      });

      // Clear form
      setName('');
      setPrice('');
      setStock('');
      setFormSuccess('Produto cadastrado com sucesso no Supabase!');
      setTimeout(() => setFormSuccess(null), 3500);
    } catch (err: any) {
      setFormError(err.message || 'Erro ao cadastrar produto.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditPrice(product.price.toString());
    setEditStock(product.stock_quantity.toString());
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const parsedPrice = parseFloat(editPrice.replace(',', '.'));
    const parsedStock = parseInt(editStock, 10);

    if (!editName.trim()) {
      alert('Informe o nome do produto.');
      return;
    }

    if (isNaN(parsedPrice) || parsedPrice < 0) {
      alert('Informe um preço válido.');
      return;
    }

    if (isNaN(parsedStock) || parsedStock < 0) {
      alert('Informe uma quantidade de estoque válida.');
      return;
    }

    try {
      setIsUpdating(true);
      await onUpdateProduct(editingProduct.id, {
        name: editName.trim(),
        price: parsedPrice,
        stock_quantity: parsedStock
      });
      setEditingProduct(null);
    } catch (err: any) {
      alert(err.message || 'Erro ao atualizar produto.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      setIsDeleting(true);
      await onDeleteProduct(deletingProduct.id);
      setDeletingProduct(null);
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir produto.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="products-module-container" className="space-y-8">
      {/* Module Title & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Módulo 1
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Produtos / Estoque</h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Cadastre novos produtos, gerencie preços e visualize a quantidade disponível em estoque.
          </p>
        </div>

        <button
          id="refresh-products-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Atualizar Dados</span>
        </button>
      </div>

      {/* Main Grid: Form on Left, List on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Registration Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">Cadastrar Produto</h2>
              <p className="text-xs text-slate-500">Preencha os campos para salvar no banco</p>
            </div>
          </div>

          {formError && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start space-x-2 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start space-x-2 text-emerald-800 text-xs">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{formSuccess}</span>
            </div>
          )}

          <form id="add-product-form" onSubmit={handleSubmitNewProduct} className="space-y-4">
            <div>
              <label htmlFor="product-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Nome do Produto *
              </label>
              <input
                id="product-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Teclado Mecânico, Caderno A4..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="product-price-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Preço Unitário (R$) *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">
                    R$
                  </span>
                  <input
                    id="product-price-input"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-medium"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="product-stock-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Qtd. em Estoque *
                </label>
                <input
                  id="product-stock-input"
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-medium"
                />
              </div>
            </div>

            <button
              id="submit-product-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-lg text-sm shadow-xs transition-colors flex items-center justify-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Gravando no Supabase...' : 'Cadastrar Produto'}</span>
            </button>
          </form>
        </div>

        {/* Right: Products List / Table */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-bold text-slate-900 text-base">Produtos em Estoque</h2>
                <p className="text-xs text-slate-500">
                  {products.length} {products.length === 1 ? 'produto cadastrado' : 'produtos cadastrados'}
                </p>
              </div>

              {/* Search */}
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="search-products-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nome..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>
            </div>

            {isLoading && products.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600 mb-2" />
                <p className="text-sm">Carregando produtos do banco...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-lg p-6">
                <Boxes className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <h3 className="text-sm font-semibold text-slate-700">Nenhum produto cadastrado</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Utilize o formulário ao lado para cadastrar manualmente seu primeiro produto.
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Nenhum produto encontrado com o termo "{searchTerm}".
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table id="products-table" className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Nome</th>
                      <th className="px-3 py-2.5">Preço Unit.</th>
                      <th className="px-3 py-2.5 text-center">Estoque Atual</th>
                      <th className="px-3 py-2.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {prod.name}
                        </td>
                        <td className="px-3 py-3 font-semibold text-slate-800">
                          R$ {prod.price.toFixed(2)}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                              prod.stock_quantity === 0
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : prod.stock_quantity < 5
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {prod.stock_quantity} un
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="inline-flex items-center space-x-1">
                            <button
                              id={`edit-product-btn-${prod.id}`}
                              onClick={() => handleOpenEdit(prod)}
                              title="Editar Produto"
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              id={`delete-product-btn-${prod.id}`}
                              onClick={() => setDeletingProduct(prod)}
                              title="Excluir Produto"
                              className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div id="edit-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-2xs">
          <div id="edit-modal-card" className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-emerald-400" />
                <span>Editar Produto</span>
              </h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1 text-slate-400 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qtd. Estoque *
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={editStock}
                    onChange={(e) => setEditStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                >
                  {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div id="delete-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-2xs">
          <div id="delete-modal-card" className="bg-white rounded-xl shadow-xl max-w-sm w-full border border-slate-200 overflow-hidden p-5 space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-2 rounded-full bg-rose-100">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Excluir Produto</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Tem certeza que deseja excluir o produto <strong>{deletingProduct.name}</strong> do banco de dados? Esta ação não pode ser desfeita.
            </p>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                id="confirm-delete-btn"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors"
              >
                {isDeleting ? 'Excluindo...' : 'Sim, Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
