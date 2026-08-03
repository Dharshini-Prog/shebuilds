import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Building2, Mail, Lock, Eye, EyeOff, ArrowRight, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../lib/authContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister: () => void;
  onOpenForgotPassword: (email: string) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AdminSignInModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSwitchToRegister,
  onOpenForgotPassword,
  onShowToast
}) => {
  const { signInAdmin, resendVerificationEmail, simulateEmailVerification } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [unverifiedNotice, setUnverifiedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setUnverifiedNotice(false);

    if (!email.trim() || !password) {
      return setErrorMessage('Please enter both official email and password');
    }

    setLoading(true);
    try {
      const res = await signInAdmin(email.trim(), password, rememberMe);

      if (res.success) {
        onShowToast('Welcome Admin', res.message, 'success');
        onClose();
      } else {
        const msgLower = res.message.toLowerCase();
        const isUnverifiedErr = msgLower.includes('not verified') || 
                                msgLower.includes('not confirmed') || 
                                msgLower.includes('unconfirmed') || 
                                msgLower.includes('verify your email') || 
                                msgLower.includes('verification');

        if (isUnverifiedErr) {
          setUnverifiedNotice(true);
        } else {
          setErrorMessage(res.message);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) return;
    setResending(true);
    const res = await resendVerificationEmail(email.trim());
    onShowToast('Verification Link Dispatched', res.message, 'info');
    setResending(false);
  };

  const handleSimulateVerify = () => {
    simulateEmailVerification(email.trim());
    onShowToast('Email Verified (Dev Mode)', 'Your official email has been marked as verified!', 'success');
    setUnverifiedNotice(false);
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
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#003366] uppercase">TNTEU Admin Sign In</h3>
              <p className="text-xs text-amber-600 font-bold">University Portal Access</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Credentials Quick Fill Banner */}
        <div className="mb-4 p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-900 text-xs space-y-2 font-medium">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold">Demo Admin (No Auth):</span> robinson@tnteu.ac.in
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('robinson@tnteu.ac.in');
                setPassword('Roundrobin_1024');
              }}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-lg text-[11px] transition-colors shadow-sm"
            >
              Fill Demo
            </button>
          </div>
          <div className="flex items-center justify-between border-t border-amber-200/60 pt-2">
            <div>
              <span className="font-bold">Registrar:</span> registrar@tnteu.ac.in
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('registrar@tnteu.ac.in');
                setPassword('admin123');
              }}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-lg text-[11px] transition-colors shadow-sm"
            >
              Auto Fill
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="p-3 bg-red-50 border-2 border-red-200 text-red-800 text-xs rounded-2xl flex items-center space-x-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {unverifiedNotice && (
            <div className="p-4 bg-amber-50 border-2 border-amber-300 text-amber-950 rounded-2xl space-y-3 font-medium">
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-amber-900">Email Verification Pending</h4>
                  <p className="text-xs mt-1 text-amber-800 leading-relaxed">
                    Your email is not verified. Please verify your email before signing in.
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendVerification}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>Resend Email</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateVerify}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  <span>Mark Email Verified</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Official TNTEU Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="email"
                required
                placeholder="registrar@tnteu.ac.in"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 font-medium">
            <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#003366] focus:ring-[#003366]"
              />
              <span>Remember Me</span>
            </label>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenForgotPassword(email);
              }}
              className="text-[#003366] hover:underline font-bold"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-2xl text-xs shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 uppercase tracking-wide"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In as Admin</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-500 pt-2 font-medium">
            New Admin Staff?{' '}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToRegister();
              }}
              className="text-[#003366] hover:underline font-bold"
            >
              Register Here
            </button>
          </p>
        </form>
      </motion.div>
    </div>
  );
};
