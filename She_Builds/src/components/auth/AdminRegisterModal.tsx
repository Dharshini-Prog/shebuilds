import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Building2, User, Mail, Shield, Phone, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../lib/authContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignIn: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AdminRegisterModal: React.FC<Props> = ({ isOpen, onClose, onSwitchToSignIn, onShowToast }) => {
  const { registerAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employee_id: '',
    department: 'Academic Affairs',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [registeredSuccessMsg, setRegisteredSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setRegisteredSuccessMsg('');

    // Field Validations
    if (!formData.name.trim()) return setErrorMessage('Full Name is required');
    if (!formData.email.trim()) return setErrorMessage('Official TNTEU Email is required');
    if (!formData.employee_id.trim()) return setErrorMessage('Employee ID is required');
    if (!formData.mobile.trim() || formData.mobile.length < 10) return setErrorMessage('Valid 10-digit Mobile Number is required');
    if (formData.password.length < 6) return setErrorMessage('Password must be at least 6 characters');
    if (formData.password !== formData.confirmPassword) return setErrorMessage('Passwords do not match');

    setLoading(true);
    try {
      const res = await registerAdmin({
        name: formData.name.trim(),
        email: formData.email.trim(),
        employee_id: formData.employee_id.trim(),
        department: formData.department,
        mobile: formData.mobile.trim(),
        password: formData.password
      });

      if (res.success) {
        setRegisteredSuccessMsg(res.message);
        onShowToast('Registration Submitted', res.message, 'success');
      } else {
        setErrorMessage(res.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed');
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
        className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden font-sans max-h-[90vh] overflow-y-auto"
      >
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-[#003366]" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#003366] uppercase">TNTEU Admin Registration</h3>
              <p className="text-xs text-amber-600 font-bold">Official University Staff Credentials</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {registeredSuccessMsg ? (
          <div className="p-6 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-center space-y-4 font-medium">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 border-2 border-emerald-200 rounded-full mx-auto flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-emerald-900">Registration Complete</h4>
              <p className="text-sm text-emerald-800 mt-2 font-medium">{registeredSuccessMsg}</p>
              <p className="text-xs text-slate-500 mt-3">
                User CANNOT login until official email verification is complete.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onSwitchToSignIn();
              }}
              className="w-full py-3 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-2xl text-xs shadow-md transition-all uppercase tracking-wide"
            >
              Proceed to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3.5 bg-red-50 border-2 border-red-200 text-red-800 text-xs rounded-2xl flex items-center space-x-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Dr. A. Arumugam"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Official Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="official@tnteu.ac.in"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Employee ID</label>
                <div className="relative">
                  <Shield className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="TNTEU-EMP-2026"
                    value={formData.employee_id}
                    onChange={e => setFormData({ ...formData, employee_id: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Department</label>
                <select
                  value={formData.department}
                  onChange={e => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                >
                  <option value="Academic Affairs">Academic Affairs</option>
                  <option value="Controller of Examinations">Controller of Examinations</option>
                  <option value="College Development Council">College Development Council</option>
                  <option value="Registrar Office">Registrar Office</option>
                  <option value="IT Cell & Digital Verification">IT Cell & Digital Verification</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={formData.mobile}
                    onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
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

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-2xl text-xs shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 uppercase tracking-wide"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Register Official Admin Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-500 pt-2 font-medium">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToSignIn();
                }}
                className="text-[#003366] hover:underline font-bold"
              >
                Sign In to Admin Portal
              </button>
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
};
