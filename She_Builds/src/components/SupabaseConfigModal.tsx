import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, Copy, Check, ShieldCheck, Key, RefreshCw, X, FileCode } from 'lucide-react';
import { getSupabaseCredentials, SUPABASE_SQL_SCHEMA } from '../lib/supabase';
import { useAuth } from '../lib/authContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const SupabaseConfigModal: React.FC<Props> = ({ isOpen, onClose, onShowToast }) => {
  const { refreshConfig } = useAuth();
  const credentials = getSupabaseCredentials();
  
  const [urlInput, setUrlInput] = useState(credentials.url || '');
  const [keyInput, setKeyInput] = useState(credentials.key || '');
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSql, setShowSql] = useState(false);

  if (!isOpen) return null;

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      localStorage.setItem('tnteu_supabase_url', urlInput.trim());
    } else {
      localStorage.removeItem('tnteu_supabase_url');
    }

    if (keyInput.trim()) {
      localStorage.setItem('tnteu_supabase_anon_key', keyInput.trim());
    } else {
      localStorage.removeItem('tnteu_supabase_anon_key');
    }

    refreshConfig();
    onShowToast('Database Config Updated', 'Supabase credentials updated for runtime active session.', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    onShowToast('SQL Schema Copied!', 'Paste this into Supabase SQL Editor to create tables.', 'success');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 text-slate-100 border border-slate-700/80 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative overflow-hidden"
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>Supabase Database & Auth Settings</span>
              </h3>
              <p className="text-xs text-slate-400">Configure connection keys or inspect schema</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Indicator */}
        <div className={`p-4 rounded-xl border mb-6 flex items-center justify-between ${
          credentials.isConfigured 
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' 
            : 'bg-blue-950/40 border-blue-500/30 text-blue-300'
        }`}>
          <div className="flex items-center space-x-3">
            <ShieldCheck className={`w-6 h-6 shrink-0 ${credentials.isConfigured ? 'text-emerald-400' : 'text-blue-400'}`} />
            <div>
              <p className="text-sm font-semibold">
                {credentials.isConfigured ? 'Connected to Active Supabase Instance' : 'Local Persistence Active (Ready for Supabase Keys)'}
              </p>
              <p className="text-xs opacity-80 mt-0.5">
                {credentials.isConfigured 
                  ? 'All authentication requests, emails, and queries flow through Supabase.' 
                  : 'You can test all sign up, sign in, email verification, and dashboard flows directly.'}
              </p>
            </div>
          </div>
        </div>

        {!showSql ? (
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                <span>Supabase Project URL (VITE_SUPABASE_URL)</span>
              </label>
              <input
                type="text"
                placeholder="https://xyzcompany.supabase.co"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                <span>Supabase Anon Public Key (VITE_SUPABASE_ANON_KEY)</span>
              </label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowSql(true)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 flex items-center space-x-2 transition-colors"
              >
                <FileCode className="w-4 h-4 text-blue-400" />
                <span>View & Copy SQL Schema Script</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl flex items-center space-x-1.5 shadow-lg shadow-blue-600/30 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Save Connection</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Copy & Paste SQL Schema into Supabase SQL Editor:</span>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition-colors"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied!' : 'Copy Schema SQL'}</span>
              </button>
            </div>

            <pre className="p-4 bg-slate-950 text-slate-300 border border-slate-800 rounded-xl text-xs font-mono max-h-60 overflow-y-auto whitespace-pre-wrap select-all">
              {SUPABASE_SQL_SCHEMA}
            </pre>

            <button
              type="button"
              onClick={() => setShowSql(false)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl transition-colors"
            >
              Back to Keys Configuration
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
