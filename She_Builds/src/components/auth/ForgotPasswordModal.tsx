import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, KeyRound, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../lib/authContext';

interface Props {
  isOpen: boolean;
  initialEmail?: string;
  onClose: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const ForgotPasswordModal: React.FC<Props> = ({ isOpen, initialEmail = '', onClose, onShowToast }) => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setErrorMsg('Please enter your official email address');

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await forgotPassword(email.trim());
      if (res.success) {
        setSentSuccess(true);
        onShowToast('Reset Email Dispatched', res.message, 'success');
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to dispatch password reset request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden font-sans"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-[#003366]" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl shadow-sm">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#003366] uppercase">Reset Account Password</h3>
              <p className="text-xs text-amber-600 font-bold">Official Portal Credentials Recovery</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="p-6 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-center space-y-4 font-medium">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 border-2 border-emerald-200 rounded-full mx-auto flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-emerald-900">Reset Email Dispatched</h4>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                We have sent password recovery instructions to <span className="font-bold underline">{email}</span>.
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-xl text-xs shadow-md transition-all uppercase tracking-wide"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 border-2 border-red-200 text-red-800 text-xs rounded-2xl flex items-center space-x-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Official Account Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@tnteu.ac.in or principal@college.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-2xl text-xs shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 uppercase tracking-wide"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Send Password Reset Email</span>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
