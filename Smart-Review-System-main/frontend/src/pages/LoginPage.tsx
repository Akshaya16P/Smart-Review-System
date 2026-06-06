import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { roleHomePaths } from '@/components/ProtectedRoute';
import { toast } from 'sonner';
import api from '@/lib/api';

/**
 * SMART REVIEW SYSTEM - Premium Futuristic Login Page
 * 
 * 🎨 COLOR PALETTE:
 * - Deep Space: #050505 (Background)
 * - Supernova Red: #f43f5e (Primary Accent)
 * - Solar Orange: #fb923c (Secondary Accent)
 * - Nebula Indigo: #4338ca (Background Glow)
 * 
 * 🧱 TYPOGRAPHY:
 * - Headings: Inter Bold / ExtraBold
 * - Body: Inter Regular / Medium
 */

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Request Account States
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestPassword, setRequestPassword] = useState('');
  const [requestRole, setRequestRole] = useState('TEAM_MEMBER');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleRequestAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!requestName.trim() || !requestEmail.trim() || !requestPassword.trim()) {
      toast.error('All fields are required');
      return;
    }

    const collegeDomainRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.edu$/;
    if (!collegeDomainRegex.test(requestEmail)) {
      toast.error('Access restricted to authorized college email IDs (@*.edu)');
      return;
    }

    setIsSubmittingRequest(true);
    try {
      const res = await api.post('/auth/register', {
        name: requestName.trim(),
        email: requestEmail.trim().toLowerCase(),
        password: requestPassword,
        role: requestRole
      });

      if (res.data?.success) {
        toast.success('Account successfully registered! You can now login.');
        setIsRequestModalOpen(false);
        setRequestName('');
        setRequestEmail('');
        setRequestPassword('');
        setRequestRole('TEAM_MEMBER');
      } else {
        toast.error(res.data?.message || 'Registration failed.');
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || error.message || 'Request failed. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error('Please enter your credentials');
      return;
    }

    // Strict college domain validation
    const collegeDomainRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.edu$/;
    if (!collegeDomainRegex.test(email)) {
      toast.error('Access restricted to authorized college email IDs (@*.edu)');
      return;
    }

    setIsLoading(true);
    try {
      const user = await login(email.trim().toLowerCase(), password);
      toast.success(`Welcome back, ${user.name}`);

      const destination = roleHomePaths[user.role] || '/';
      navigate(destination, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#050505] text-white selection:bg-rose-500/30 overflow-hidden font-inter relative">

      {/* Dynamic Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/[0.03] rounded-full blur-[140px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-600/[0.03] rounded-full blur-[120px] pointer-events-none" />

      {/* --- LEFT SIDE: BRANDING & VISUALS --- */}
      <div className="hidden lg:flex lg:w-[55%] relative flex-col justify-center px-24 overflow-hidden border-r border-white/[0.03]">

        {/* Subtle Star Grid */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwxKSIvPjwvc3ZnPg==')]" />

        {/* Planet Visual (Abstract CSS) */}
        <div className="absolute left-[-250px] top-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-indigo-950 via-[#050505] to-black opacity-30 blur-md border border-indigo-500/10 shadow-[0_0_150px_rgba(79,70,229,0.05)] animate-float pointer-events-none" />

        <div className="relative z-10 animate-in fade-in slide-in-from-left-16 duration-1000 ease-out">
          <div className="flex items-center gap-4 mb-20">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-[0_0_40px_rgba(244,63,94,0.3)] border border-white/10 group">
              <ShieldCheck className="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-500" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase text-white/90">Smart Review System</span>
          </div>

          <h1 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-tighter mb-8">
            SMART <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-orange-500 to-rose-500 bg-[length:200%_auto] animate-gradient-x">REVIEW</span> <br />
            SYSTEM
          </h1>

          <div className="space-y-8">
            <p className="text-base text-white/50 font-medium max-w-xl leading-relaxed">
              Transforming academic evaluation into <span className="text-white/90">intelligent insights</span> through neural analysis.
            </p>
            <div className="flex items-center gap-4 text-[9px] font-black text-rose-500 uppercase tracking-[0.45em]">
              <span className="w-16 h-[1px] bg-rose-500/30" />
              Analyze · Improve · Evolve
            </div>
          </div>
        </div>

        {/* System Status Indicators */}
        <div className="absolute bottom-16 left-24 flex items-center gap-16 opacity-20">
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Protocol</span>
            <span className="text-[11px] font-bold text-indigo-400">SEC-ALPHA-v4</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Processing</span>
            <span className="text-[11px] font-bold text-rose-400">REAL-TIME</span>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: AUTHENTICATION --- */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 lg:p-24 relative">


        {/* Login Card */}
        <div className="w-full max-w-[480px] relative z-10 animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">

          <div className="bg-[#0c0c0c]/40 backdrop-blur-3xl border border-white/[0.05] rounded-[40px] p-10 lg:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden group hover:border-white/[0.08] transition-all duration-500">

            {/* Soft inner glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

            <div className="relative z-10 mb-10">
              <h2 className="text-2xl font-black text-white mb-3 tracking-tight">Login Portal</h2>
              <p className="text-white/40 font-medium leading-relaxed text-[12px]">
                Synchronize your college credentials with the evaluator core.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6 relative z-10">
              {/* Email Gateway */}
              <div className="space-y-3">
                <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30 ml-1">College Gateway Email</label>
                <div className="relative group/input">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/10 group-focus-within/input:text-rose-500 transition-all duration-500" />
                  <input
                    type="email"
                    placeholder="user@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-16 pr-6 py-[18px] bg-white/[0.02] border border-white/[0.06] rounded-[18px] text-white placeholder-white/10 focus:border-rose-500/40 focus:bg-rose-500/[0.02] outline-none transition-all duration-500 shadow-inner"
                    required
                  />
                </div>
              </div>

              {/* Secure Cipher */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30">Security Cipher</label>
                  <button type="button" className="text-[8px] font-black text-rose-500 hover:text-rose-400 tracking-[0.2em] transition-all" onClick={() => toast.info('Password reset is not enabled in this build.')}>FORGOT?</button>
                </div>
                <div className="relative group/input">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/10 group-focus-within/input:text-rose-500 transition-all duration-500" />
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-16 pr-6 py-[18px] bg-white/[0.02] border border-white/[0.06] rounded-[18px] text-white placeholder-white/10 focus:border-rose-500/40 focus:bg-rose-500/[0.02] outline-none transition-all duration-500 shadow-inner"
                    required
                  />
                </div>
              </div>

              {/* Persistence Toggle */}
              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-3 cursor-pointer group/check">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="w-5 h-5 border border-white/10 rounded-lg transition-all peer-checked:bg-rose-500 peer-checked:border-rose-500 bg-white/[0.03]" />
                    <CheckCircle2 className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-300" />
                  </div>
                  <span className="text-[10px] font-bold text-white/20 group-hover:text-white/40 transition-colors uppercase tracking-widest">Remember Session</span>
                </label>
              </div>

              {/* Command Actions */}
              <div className="space-y-5 pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full py-4 bg-gradient-to-r from-rose-600 via-orange-600 to-rose-600 bg-[length:200%_auto] text-white font-black rounded-[18px] shadow-[0_15px_35px_-10px_rgba(244,63,94,0.4)] hover:bg-right hover:scale-[1.01] active:scale-[0.99] transition-all duration-700 disabled:opacity-50 tracking-[0.16em] text-[10px]"
                >
                  <div className="flex items-center justify-center gap-3">
                    {isLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        INITIALIZE LOGIN
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
                      </>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(true)}
                  className="w-full py-3.5 border border-white/[0.06] text-white/30 font-black text-[8px] rounded-xl hover:bg-white/[0.02] hover:text-white/60 hover:border-white/[0.1] transition-all tracking-[0.36em] uppercase"
                >
                  Request Account
                </button>
              </div>

              {/* Restricted Access Alert */}
              <div className="flex flex-col items-center gap-5 pt-8">
                <div className="w-1/3 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <p className="text-center text-[8px] font-black text-white/10 uppercase tracking-[0.28em] leading-loose">
                  Authorized Personnel Only <br />
                  <span className="text-rose-500/30">Admin & Faculty Restricted</span>
                </p>
              </div>
            </form>
          </div>

          {/* Quick Access Tokens */}
          <div className="mt-12 flex flex-col items-center gap-5 animate-in fade-in duration-1000 delay-700">
            <div className="flex items-center gap-3 text-[7px] font-black text-white/10 tracking-[0.45em] uppercase">
              <div className="w-8 h-px bg-white/5" />
              Quick-Access Tokens
              <div className="w-8 h-px bg-white/5" />
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { label: 'Admin Core', email: 'admin@college.edu', pass: '123456' },
                { label: 'Faculty Core', email: 'faculty@college.edu', pass: '123456' },
                { label: 'Student Access', email: 'student@college.edu', pass: '123456' },
                { label: 'Member Access', email: 'member@college.edu', pass: '123456' }
              ].map(item => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setEmail(item.email);
                    setPassword(item.pass);
                    toast.success(`${item.label} credentials ready`);
                  }}
                  className="px-4 py-2 rounded-full bg-white/[0.01] border border-white/[0.04] text-[8px] font-black text-white/20 hover:bg-rose-500/5 hover:text-rose-500 hover:border-rose-500/20 transition-all duration-300 uppercase tracking-widest"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Request Account Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[#0c0c0c]/90 border border-white/[0.08] rounded-[40px] p-8 lg:p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] relative w-full max-w-[500px] overflow-hidden group">
            {/* Soft inner glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/[0.02] to-transparent opacity-100" />
            
            <div className="relative z-10 mb-8">
              <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Request Credentials</h3>
              <p className="text-white/40 font-medium leading-relaxed text-[12px]">
                Submit your request to register a new academic node.
              </p>
            </div>

            <form onSubmit={handleRequestAccount} className="space-y-5 relative z-10">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30 ml-1">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={requestName}
                  onChange={(e) => setRequestName(e.target.value)}
                  className="w-full px-6 py-4 bg-white/[0.02] border border-white/[0.06] rounded-[18px] text-white placeholder-white/10 focus:border-rose-500/40 focus:bg-rose-500/[0.02] outline-none transition-all duration-500 text-sm"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30 ml-1">College Email</label>
                <input
                  type="email"
                  placeholder="user@college.edu"
                  value={requestEmail}
                  onChange={(e) => setRequestEmail(e.target.value)}
                  className="w-full px-6 py-4 bg-white/[0.02] border border-white/[0.06] rounded-[18px] text-white placeholder-white/10 focus:border-rose-500/40 focus:bg-rose-500/[0.02] outline-none transition-all duration-500 text-sm"
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30 ml-1">Security Cipher</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={requestPassword}
                  onChange={(e) => setRequestPassword(e.target.value)}
                  className="w-full px-6 py-4 bg-white/[0.02] border border-white/[0.06] rounded-[18px] text-white placeholder-white/10 focus:border-rose-500/40 focus:bg-rose-500/[0.02] outline-none transition-all duration-500 text-sm"
                  required
                />
              </div>

              {/* Role Select */}
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.28em] text-white/30 ml-1">Assign Node Role</label>
                <select
                  value={requestRole}
                  onChange={(e) => setRequestRole(e.target.value)}
                  className="w-full px-6 py-4 bg-black border border-white/[0.06] rounded-[18px] text-white focus:border-rose-500/40 outline-none transition-all duration-500 text-sm"
                  required
                >
                  <option value="TEAM_MEMBER">Student (Team Member)</option>
                  <option value="LEADER">Student (Team Leader)</option>
                  <option value="GUIDE">Faculty (Guide)</option>
                  <option value="PANEL">Panel Reviewer</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="flex-1 py-4 border border-white/[0.06] text-white/40 font-black text-[10px] rounded-[18px] hover:bg-white/[0.02] hover:text-white/60 transition-all tracking-[0.16em] uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRequest}
                  className="flex-1 py-4 bg-gradient-to-r from-rose-600 to-orange-600 text-white font-black rounded-[18px] shadow-[0_15px_30px_rgba(244,63,94,0.3)] hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 tracking-[0.16em] text-[10px]"
                >
                  {isSubmittingRequest ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'SUBMIT REQUEST'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(-50%) translateX(0px); }
          50% { transform: translateY(-52%) translateX(15px); }
        }
        .animate-float {
          animation: float 12s ease-in-out infinite;
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          animation: gradient-x 15s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
