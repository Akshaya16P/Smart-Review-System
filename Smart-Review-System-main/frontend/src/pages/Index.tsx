import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import { Loader2, Zap } from 'lucide-react';

const Index: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      // Redirect based on standardized production roles
      const role = String(user?.role || '').toUpperCase();
      
      switch (role) {
        case 'ADMIN':
        case 'SUPER_ADMIN':
          navigate('/admin/dashboard');
          break;
        case 'GUIDE':
          navigate('/guide/dashboard');
          break;
        case 'LEADER':
        case 'TEAM_MEMBER':
          navigate('/student/dashboard');
          break;
        default:
          navigate('/login');
      }
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-2xl shadow-blue-500/20 animate-pulse">
          <Zap className="w-10 h-10 text-white fill-white" />
        </div>
        
        <div className="text-center">
          <h1 className="text-2xl font-black text-white tracking-tight uppercase mb-2">Smart Review System</h1>
          <p className="text-blue-400/60 font-bold tracking-[0.2em] text-[10px] uppercase">Neural Routing Engine</p>
        </div>

        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-xl">
          <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
          <span className="text-sm font-bold text-white/70">Authorizing Session...</span>
        </div>
      </div>

      <div className="absolute bottom-8 text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">
        Smart Review System &copy; 2026
      </div>
    </div>
  );
};

export default Index;
