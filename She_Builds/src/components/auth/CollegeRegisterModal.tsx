import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, GraduationCap, Building, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, MapPin, Award, UserCheck } from 'lucide-react';
import { useAuth } from '../../lib/authContext';
import { TN_DISTRICTS } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignIn: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const CollegeRegisterModal: React.FC<Props> = ({ isOpen, onClose, onSwitchToSignIn, onShowToast }) => {
  const { registerCollege } = useAuth();

  const [formData, setFormData] = useState({
    college_name: '',
    college_code: '',
    affiliation_number: '',
    district: TN_DISTRICTS[2], // Chennai default
    principal_name: '',
    email: '',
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

    if (!formData.college_name.trim()) return setErrorMessage('College Name is required');
    if (!formData.college_code.trim()) return setErrorMessage('College Code is required');
    if (!formData.affiliation_number.trim()) return setErrorMessage('Affiliation Number is required');
    if (!formData.principal_name.trim()) return setErrorMessage('Principal Name is required');
    if (!formData.email.trim()) return setErrorMessage('Official College Email is required');
    if (!formData.mobile.trim() || formData.mobile.length < 10) return setErrorMessage('Valid 10-digit Mobile Number is required');
    if (formData.password.length < 6) return setErrorMessage('Password must be at least 6 characters');
    if (formData.password !== formData.confirmPassword) return setErrorMessage('Passwords do not match');

    setLoading(true);
    try {
      const res = await registerCollege({
        college_name: formData.college_name.trim(),
        college_code: formData.college_code.trim(),
        affiliation_number: formData.affiliation_number.trim(),
        district: formData.district,
        principal_name: formData.principal_name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        password: formData.password
      });

      if (res.success) {
        setRegisteredSuccessMsg(res.message);
        onShowToast('College Registered', res.message, 'success');
      } else {
        setErrorMessage(res.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'College registration failed');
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
        className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden font-sans max-h-[90vh] overflow-y-auto"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-[#003366]" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#003366] uppercase">Affiliated College Registration</h3>
              <p className="text-xs text-amber-600 font-bold">TNTEU Affiliation Portal</p>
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
              <h4 className="text-lg font-bold text-emerald-900">Registration Successful</h4>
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
              Proceed to College Sign In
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
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">College Name</label>
              <div className="relative">
                <Building className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Government College of Education"
                  value={formData.college_name}
                  onChange={e => setFormData({ ...formData, college_name: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">College Code</label>
                <div className="relative">
                  <Award className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="TNTEU10402"
                    value={formData.college_code}
                    onChange={e => setFormData({ ...formData, college_code: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Affiliation Number</label>
                <div className="relative">
                  <Award className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="AFF/2026/0892"
                    value={formData.affiliation_number}
                    onChange={e => setFormData({ ...formData, affiliation_number: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">District</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 z-10" />
                  <select
                    value={formData.district}
                    onChange={e => setFormData({ ...formData, district: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  >
                    {TN_DISTRICTS.map(dist => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Principal Name</label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Dr. S. Kanthasamy"
                    value={formData.principal_name}
                    onChange={e => setFormData({ ...formData, principal_name: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Official College Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="principal@college.edu"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="9842104521"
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
                  <span>Register College Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-500 pt-2 font-medium">
              Already registered your college?{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToSignIn();
                }}
                className="text-[#003366] hover:underline font-bold"
              >
                Sign In Here
              </button>
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
};
