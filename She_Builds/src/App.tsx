import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/authContext';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { CollegeDashboard } from './components/dashboards/CollegeDashboard';
import { AdminSignInModal } from './components/auth/AdminSignInModal';
import { AdminRegisterModal } from './components/auth/AdminRegisterModal';
import { CollegeSignInModal } from './components/auth/CollegeSignInModal';
import { CollegeRegisterModal } from './components/auth/CollegeRegisterModal';
import { ForgotPasswordModal } from './components/auth/ForgotPasswordModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { ToastContainer } from './components/ToastContainer';
import { ToastMessage } from './types';

function MainApp() {
  const { userRole, isEmailVerified, loading, signOut } = useAuth();

  // Modal visibility states
  const [showAdminSignIn, setShowAdminSignIn] = useState(false);
  const [showAdminRegister, setShowAdminRegister] = useState(false);
  const [showCollegeSignIn, setShowCollegeSignIn] = useState(false);
  const [showCollegeRegister, setShowCollegeRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (title: string, message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleOpenForgotPassword = (email: string) => {
    setForgotEmail(email);
    setShowForgotPassword(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-sans">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-lg font-bold tracking-wide">Connecting TNTEU Digital Portal...</h3>
          <p className="text-xs text-slate-400">Verifying secure role credentials and Supabase database authentication</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        onOpenSupabaseModal={() => setShowSupabaseModal(true)}
        onNavigateHome={() => {
          if (userRole && isEmailVerified) {
            // Stay on role dashboard or sign out if wanted
          }
        }}
      />

      <div className="flex-1">
        {/* Protected Dashboard Route Render */}
        {userRole === 'admin' && isEmailVerified ? (
          <AdminDashboard onShowToast={addToast} />
        ) : userRole === 'college' && isEmailVerified ? (
          <CollegeDashboard onShowToast={addToast} />
        ) : (
          <LandingPage
            onOpenAdminSignIn={() => setShowAdminSignIn(true)}
            onOpenAdminRegister={() => setShowAdminRegister(true)}
            onOpenCollegeSignIn={() => setShowCollegeSignIn(true)}
            onOpenCollegeRegister={() => setShowCollegeRegister(true)}
          />
        )}
      </div>

      {/* Authentication Modals */}
      <AdminSignInModal
        isOpen={showAdminSignIn}
        onClose={() => setShowAdminSignIn(false)}
        onSwitchToRegister={() => {
          setShowAdminSignIn(false);
          setShowAdminRegister(true);
        }}
        onOpenForgotPassword={handleOpenForgotPassword}
        onShowToast={addToast}
      />

      <AdminRegisterModal
        isOpen={showAdminRegister}
        onClose={() => setShowAdminRegister(false)}
        onSwitchToSignIn={() => {
          setShowAdminRegister(false);
          setShowAdminSignIn(true);
        }}
        onShowToast={addToast}
      />

      <CollegeSignInModal
        isOpen={showCollegeSignIn}
        onClose={() => setShowCollegeSignIn(false)}
        onSwitchToRegister={() => {
          setShowCollegeSignIn(false);
          setShowCollegeRegister(true);
        }}
        onOpenForgotPassword={handleOpenForgotPassword}
        onShowToast={addToast}
      />

      <CollegeRegisterModal
        isOpen={showCollegeRegister}
        onClose={() => setShowCollegeRegister(false)}
        onSwitchToSignIn={() => {
          setShowCollegeRegister(false);
          setShowCollegeSignIn(true);
        }}
        onShowToast={addToast}
      />

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        initialEmail={forgotEmail}
        onClose={() => setShowForgotPassword(false)}
        onShowToast={addToast}
      />

      <SupabaseConfigModal
        isOpen={showSupabaseModal}
        onClose={() => setShowSupabaseModal(false)}
        onShowToast={addToast}
      />

      {/* Global Toast Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
