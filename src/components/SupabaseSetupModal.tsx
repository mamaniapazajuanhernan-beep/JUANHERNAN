import { useState, type FormEvent } from 'react';
import { 
  X, 
  Database, 
  Copy, 
  Check, 
  ExternalLink, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle,
  Code
} from 'lucide-react';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  clearSupabaseCredentials, 
  DEFAULT_SUPABASE_SQL 
} from '../lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshConnection: () => Promise<void>;
  connectionStatus: {
    ok: boolean;
    message: string;
    tableProducts?: boolean;
    tableSales?: boolean;
  };
}

export default function SupabaseSetupModal({
  isOpen,
  onClose,
  onRefreshConnection,
  connectionStatus
}: SupabaseSetupModalProps) {
  const currentCreds = getSupabaseCredentials();
  const [url, setUrl] = useState(currentCreds.url);
  const [anonKey, setAnonKey] = useState(currentCreds.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    saveSupabaseCredentials(url, anonKey);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    setTesting(true);
    await onRefreshConnection();
    setTesting(false);
  };

  const handleReset = async () => {
    clearSupabaseCredentials();
    setUrl('');
    setAnonKey('');
    await onRefreshConnection();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(DEFAULT_SUPABASE_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleTest = async () => {
    setTesting(true);
    await onRefreshConnection();
    setTesting(false);
  };

  return (
    <div id="supabase-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div 
        id="supabase-modal-container" 
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-8"
      >
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Configuração do Supabase</h2>
              <p className="text-xs text-slate-400">Armazenamento permanente dos 3 módulos</p>
            </div>
          </div>
          <button
            id="close-supabase-modal-btn"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Connection Status Banner */}
          <div 
            className={`p-4 rounded-lg border text-sm flex items-start space-x-3 ${
              connectionStatus.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {connectionStatus.ok ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="font-semibold">
                {connectionStatus.ok ? 'Status: Conectado e Operacional' : 'Status: Aguardando Configuração'}
              </p>
              <p className="text-xs mt-0.5 opacity-90">{connectionStatus.message}</p>
            </div>
            <button
              id="test-connection-btn"
              onClick={handleTest}
              disabled={testing}
              className="px-2.5 py-1 text-xs font-medium bg-white rounded border shadow-xs hover:bg-slate-50 flex items-center space-x-1 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
              <span>Testar</span>
            </button>
          </div>

          {/* Form to configure credentials */}
          <form id="supabase-config-form" onSubmit={handleSave} className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              1. Credenciais do Supabase
            </h3>
            
            <div>
              <label htmlFor="supabase-url" className="block text-xs font-semibold text-slate-700 mb-1">
                Project URL (VITE_SUPABASE_URL)
              </label>
              <input
                id="supabase-url"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://seu-projeto.supabase.co"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-mono"
              />
            </div>

            <div>
              <label htmlFor="supabase-anon-key" className="block text-xs font-semibold text-slate-700 mb-1">
                Project API Key (Anon / Public) (VITE_SUPABASE_ANON_KEY)
              </label>
              <input
                id="supabase-anon-key"
                type="text"
                required
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-mono text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                id="reset-creds-btn"
                onClick={handleReset}
                className="text-xs text-slate-500 hover:text-rose-600 underline"
              >
                Limpar credenciais locais
              </button>

              <div className="flex items-center space-x-2">
                {saveSuccess && (
                  <span className="text-xs text-emerald-600 font-medium flex items-center space-x-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Salvo!</span>
                  </span>
                )}
                <button
                  type="submit"
                  id="save-creds-btn"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors"
                >
                  Salvar e Conectar
                </button>
              </div>
            </div>
          </form>

          <hr className="border-slate-200" />

          {/* Step 2: SQL Script */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Code className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  2. Script SQL (Tabelas do ERP)
                </h3>
              </div>
              <button
                id="copy-sql-btn"
                onClick={handleCopySql}
                className="px-3 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md border border-slate-300 flex items-center space-x-1.5 transition-colors"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar SQL</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              No painel do Supabase, abra o menu <strong>SQL Editor</strong>, cole o código abaixo e clique em <strong>Run</strong> para criar as tabelas <code className="bg-slate-100 px-1 rounded text-emerald-700">products</code> e <code className="bg-slate-100 px-1 rounded text-emerald-700">sales</code>:
            </p>

            <div className="relative">
              <pre className="bg-slate-900 text-slate-200 text-xs p-3 rounded-lg overflow-x-auto max-h-48 font-mono border border-slate-800 leading-relaxed">
                {DEFAULT_SUPABASE_SQL}
              </pre>
            </div>
          </div>

          {/* Supabase Guide link */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-800">Ainda não tem conta no Supabase?</span>
              <p className="text-[11px] text-slate-500">Crie um projeto gratuito em supabase.com em menos de 1 minuto.</p>
            </div>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-emerald-700 font-semibold hover:underline"
            >
              <span>Abrir Supabase</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            id="modal-finish-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Fechar Janela
          </button>
        </div>
      </div>
    </div>
  );
}
