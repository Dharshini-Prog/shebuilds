import React from 'react';
import { GraduationCap, ShieldCheck, LogOut, PhoneCall, Database } from 'lucide-react';
import { useAuth } from '../lib/authContext';

interface HeaderProps {
  onOpenSupabaseModal: () => void;
  onNavigateHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSupabaseModal, onNavigateHome }) => {
  const { user, userRole, signOut, isEmailVerified, collegeProfile, adminProfile, supabaseConfigured } = useAuth();

  return (
    <header className="w-full bg-[#003366] border-b-4 border-amber-500 text-white shadow-xl sticky top-0 z-40 shrink-0">
      {/* Top Government Ribbon */}
      <div className="bg-[#002244] px-4 py-1.5 border-b border-blue-900/50 text-[11px] font-medium text-blue-100 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-bold text-amber-400 tracking-wider uppercase">
              GOVERNMENT OF TAMIL NADU
            </span>
            <span className="hidden sm:inline text-blue-300/50">|</span>
            <span className="hidden sm:inline text-blue-100 font-semibold uppercase tracking-wide">
              TAMIL NADU TEACHERS EDUCATION UNIVERSITY
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-1.5 text-blue-100 text-[11px]">
              <PhoneCall className="w-3 h-3 text-amber-400" />
              <span>Helpline: 044-28389000</span>
            </div>

            <button
              onClick={onOpenSupabaseModal}
              className={`px-3 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center space-x-1 transition-all ${
                supabaseConfigured 
                  ? 'bg-emerald-600/90 text-emerald-100 border border-emerald-400/50' 
                  : 'bg-amber-500 text-slate-950 font-black hover:bg-amber-400 shadow-md'
              }`}
            >
              <Database className="w-3 h-3" />
              <span>{supabaseConfigured ? 'Supabase Active' : 'Configure Database'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Banner Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div 
          onClick={onNavigateHome}
          className="flex items-center space-x-4 cursor-pointer group select-none"
        >
          {/* Circular TN Emblem / Crest Badge */}
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#003366] font-black border-2 border-amber-500 shadow-lg group-hover:scale-105 transition-transform shrink-0">
            <GraduationCap className="w-6 h-6 text-[#003366] group-hover:text-amber-600 transition-colors" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-white font-black text-lg sm:text-xl leading-none tracking-tight uppercase group-hover:text-amber-300 transition-colors">
                Tamil Nadu Teachers Education University
              </h1>
            </div>
            <p className="text-blue-100 text-xs mt-1 font-semibold tracking-widest uppercase">
              Unified Digital Administrative Portal
            </p>
          </div>
        </div>

        {/* Right Auth / Navigation Status */}
        <div className="flex items-center space-x-4">
          {user && isEmailVerified ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex flex-col items-end text-right">
                <span className="text-xs font-bold text-white">
                  {userRole === 'admin' 
                    ? (adminProfile?.name || 'TNTEU Admin') 
                    : (collegeProfile?.college_name || user.name)}
                </span>
                <span className={`text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full mt-0.5 ${
                  userRole === 'admin'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
                }`}>
                  {userRole === 'admin' ? 'TNTEU Admin' : 'Affiliated Institution'}
                </span>
              </div>

              <button
                onClick={signOut}
                className="px-4 py-2 bg-slate-900/80 hover:bg-red-600 text-white border border-slate-700/80 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md uppercase tracking-wider"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-6">
              <nav className="hidden md:flex gap-6">
                <span className="text-blue-100/90 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Secure Portal</span>
                </span>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

