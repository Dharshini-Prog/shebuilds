import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  GraduationCap, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  Bell, 
  Search, 
  MapPin, 
  School,
  Lock,
  Mail,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../lib/authContext';
import { TN_DISTRICTS } from '../types';

interface LandingPageProps {
  onOpenAdminSignIn: () => void;
  onOpenAdminRegister: () => void;
  onOpenCollegeSignIn: () => void;
  onOpenCollegeRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAdminSignIn,
  onOpenAdminRegister,
  onOpenCollegeSignIn,
  onOpenCollegeRegister
}) => {
  const { circulars, colleges } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('All');

  // Filter approved colleges for public search
  const approvedColleges = colleges.filter(c => {
    const matchesSearch = c.college_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.college_code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDistrict = selectedDistrictFilter === 'All' || c.district === selectedDistrictFilter;
    return matchesSearch && matchesDistrict;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans relative overflow-x-hidden selection:bg-[#003366] selection:text-white">
      {/* Background Geometric Dot Pattern */}
      <div className="absolute inset-0 bg-geometric-dots opacity-40 pointer-events-none" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 relative z-10 space-y-12">
        
        {/* Hero Section */}
        <section className="text-center space-y-3 max-w-3xl mx-auto pt-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white border-2 border-slate-200 text-[#003366] text-xs font-bold uppercase tracking-widest shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Government Governance Portal • Tamil Nadu</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-5xl font-black tracking-tighter text-[#003366] uppercase"
          >
            TNTEU DIGITAL GATEWAY
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 max-w-2xl text-sm sm:text-base leading-relaxed mx-auto font-medium"
          >
            A unified platform for administrative governance and affiliated college operations. Select your portal to access specialized services and university management tools.
          </motion.p>
        </section>

        {/* University Orders Marquee */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 }}
          className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 flex items-center space-x-3 shadow-sm"
        >
          <div className="flex items-center space-x-2 px-3.5 py-1.5 bg-amber-500 text-white rounded-full text-xs font-bold shrink-0 uppercase tracking-wider shadow">
            <Bell className="w-4 h-4 animate-bounce" />
            <span>University Orders</span>
          </div>

          <div className="overflow-hidden flex-1 relative">
            <div className="whitespace-nowrap animate-marquee flex items-center space-x-8 text-xs font-semibold text-slate-700">
              {circulars.map((circ, idx) => (
                <span key={circ.id || idx} className="inline-flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#003366]" />
                  <span className="font-bold text-[#003366]">[{circ.ref_number}]</span>
                  <span>{circ.title}</span>
                  <span className="text-slate-400">({circ.published_date})</span>
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* TWO PRIMARY SELECTION CARDS (GEOMETRIC BALANCE STYLE) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 w-full max-w-5xl mx-auto pt-4">
          
          {/* CARD 1: TNTEU ADMIN */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="group relative bg-white border-2 border-slate-200 rounded-3xl p-8 flex flex-col items-center shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition-all hover:border-[#003366] hover:shadow-2xl"
          >
            <div className="absolute -top-5 bg-[#003366] text-white px-6 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase shadow-md">
              University Office
            </div>

            <div className="w-20 h-20 bg-blue-50 border-2 border-blue-100 rounded-2xl flex items-center justify-center mb-5 text-4xl shadow-inner text-[#003366]">
              🏛️
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mb-2">TNTEU Admin</h3>
            <p className="text-slate-500 text-xs sm:text-sm text-center mb-6 h-10 px-2 font-medium">
              Internal portal for university staff, department heads, CDC staff, and officials.
            </p>

            <ul className="w-full space-y-2 text-xs text-slate-600 mb-8 border-t border-slate-100 pt-4">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#003366]" />
                <span>College Affiliation Approvals & Inspection Management</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#003366]" />
                <span>Publish University Circulars & Exam Notifications</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#003366]" />
                <span>Verify Student Admissions & Degree Eligibility Returns</span>
              </li>
            </ul>

            <div className="w-full flex flex-col gap-3">
              <button
                onClick={onOpenAdminSignIn}
                className="w-full bg-[#003366] text-white py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-blue-900 transition-colors shadow-lg flex items-center justify-center space-x-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In as Admin</span>
              </button>
              <button
                onClick={onOpenAdminRegister}
                className="w-full bg-white text-[#003366] border-2 border-slate-200 py-3 rounded-xl font-bold text-sm tracking-wide hover:border-[#003366] transition-all flex items-center justify-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register Staff Account</span>
              </button>
            </div>
          </motion.div>

          {/* CARD 2: AFFILIATED COLLEGE */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="group relative bg-white border-2 border-slate-200 rounded-3xl p-8 flex flex-col items-center shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition-all hover:border-[#003366] hover:shadow-2xl"
          >
            <div className="absolute -top-5 bg-amber-500 text-white px-6 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase shadow-md">
              Institution Portal
            </div>

            <div className="w-20 h-20 bg-amber-50 border-2 border-amber-100 rounded-2xl flex items-center justify-center mb-5 text-4xl shadow-inner text-amber-600">
              🏫
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mb-2">Affiliated College</h3>
            <p className="text-slate-500 text-xs sm:text-sm text-center mb-6 h-10 px-2 font-medium">
              Secure access for college principals, coordinators, and administrative staff.
            </p>

            <ul className="w-full space-y-2 text-xs text-slate-600 mb-8 border-t border-slate-100 pt-4">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Submit Student Admission Eligibility Returns</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Access Official TNTEU Orders & Circulars</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Manage College Profile & Renewal Status</span>
              </li>
            </ul>

            <div className="w-full flex flex-col gap-3">
              <button
                onClick={onOpenCollegeSignIn}
                className="w-full bg-[#003366] text-white py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-blue-900 transition-colors shadow-lg flex items-center justify-center space-x-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In as College</span>
              </button>
              <button
                onClick={onOpenCollegeRegister}
                className="w-full bg-white text-[#003366] border-2 border-slate-200 py-3 rounded-xl font-bold text-sm tracking-wide hover:border-[#003366] transition-all flex items-center justify-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register New College</span>
              </button>
            </div>
          </motion.div>

        </section>

        {/* Quick Metrics Bar */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 text-center shadow-sm">
            <span className="text-2xl sm:text-3xl font-black text-[#003366]">38</span>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Districts Covered</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 text-center shadow-sm">
            <span className="text-2xl sm:text-3xl font-black text-amber-500">650+</span>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Affiliated Colleges</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 text-center shadow-sm">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">1,20,000+</span>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Active Students</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 text-center shadow-sm">
            <span className="text-2xl sm:text-3xl font-black text-[#003366]">100%</span>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Digital Sync</p>
          </div>
        </section>

        {/* Directory Section */}
        <section className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#003366] flex items-center space-x-2">
                <School className="w-6 h-6 text-[#003366]" />
                <span>Affiliated College Verification Directory</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Search verified B.Ed/M.Ed institutions and affiliation code numbers
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-48">
                <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
                <select
                  value={selectedDistrictFilter}
                  onChange={e => setSelectedDistrictFilter(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-bold focus:outline-none focus:border-[#003366] appearance-none"
                >
                  <option value="All">All Districts (38)</option>
                  {TN_DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search college name or code..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {approvedColleges.length > 0 ? (
              approvedColleges.map((col) => (
                <div
                  key={col.id}
                  className="p-4 bg-slate-50 border-2 border-slate-200 hover:border-[#003366] rounded-2xl transition-all space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-800">{col.college_name}</h4>
                      <div className="flex items-center space-x-2 mt-1 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-[#003366] shrink-0" />
                        <span>{col.district} District</span>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0">
                      Approved
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2 font-medium">
                    <span>Code: <strong className="text-[#003366]">{col.college_code}</strong></span>
                    <span>Affiliation: <strong className="text-slate-800">{col.affiliation_number}</strong></span>
                    <span>Principal: <strong className="text-slate-800">{col.principal_name}</strong></span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-slate-400 text-xs font-medium">
                No affiliated colleges found matching your search.
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Footer Info Section (Geometric Balance Style) */}
      <footer className="bg-slate-100 border-t-2 border-slate-200 px-6 sm:px-10 py-6 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center text-lg shrink-0">
              <Lock className="w-5 h-5 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Security</p>
              <p className="text-xs font-semibold text-slate-700">Supabase Encrypted</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center text-lg shrink-0">
              <Mail className="w-5 h-5 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Verification</p>
              <p className="text-xs font-semibold text-slate-700">Official Email Required</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center text-lg shrink-0">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Status</p>
              <p className="text-xs font-bold text-emerald-600">System Operational</p>
            </div>
          </div>

          <div className="flex flex-col justify-center sm:text-right">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">© 2026 TNTEU Administrative Services</p>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">Government of Tamil Nadu</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
