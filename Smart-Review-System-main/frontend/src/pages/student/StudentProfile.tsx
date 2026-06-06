import React from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { 
    ShieldCheck, 
    Lock, 
    Mail, 
    Phone, 
    Hash, 
    Briefcase, 
    Building2, 
    MapPin, 
    TrendingUp, 
    Calendar 
} from 'lucide-react';

interface ProfileInfo {
  name: string;
  rollNo: string;
  branch: string;
  dept: string;
  college: string;
  cgpa: string;
  phone: string;
  parent: string;
  dob: string;
  email: string;
  address: string;
}

const PROFILE_DATA: Record<string, ProfileInfo> = {
  'leader@test.com': { name: 'Kutchula Siddu', rollNo: '23MH1A42A1', branch: 'AIML', dept: 'CSE', college: 'ACET', cgpa: '8.24', phone: '6305198912', parent: '6305198993', dob: '03 June 2006', email: '23mhsia42a1@acet.ac.in', address: 'Aditya Nagar, Surampalem, Andhra Pradesh' },
  'member@test.com': { name: 'Pandi Akshaya', rollNo: '23P31A1218', branch: 'IT', dept: 'CSE', college: 'ACET', cgpa: '8.24', phone: '8074346318', parent: '9989648136', dob: '16 June 2006', email: '23P31A1218@acet.ac.in', address: 'Aditya Nagar, Surampalem, Andhra Pradesh' },
};

const StudentProfile: React.FC = () => {
  const { user } = useAuthStore();
  const p = PROFILE_DATA[user?.email || ''] || PROFILE_DATA['leader@test.com'];
  const initials = (user?.name || p.name).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const role = String(user?.role || '').toUpperCase();

  return (
    <AppLayout>
      <PageHeader title="Operative Profile" breadcrumbs={[{ label: 'Student' }, { label: 'Profile' }]} />

      <div className="max-w-5xl mx-auto pb-20">
          <div className="rounded-[48px] border border-white/[0.1] p-10 flex flex-col md:flex-row items-center gap-10 mb-10 shadow-2xl relative overflow-hidden group" style={{ background: 'linear-gradient(135deg, rgba(0,48,135,0.4), rgba(15,23,42,0.8))' }}>
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                <ShieldCheck className="w-64 h-64 text-orange-500" />
            </div>

            <div className="w-[160px] h-[160px] rounded-[48px] flex items-center justify-center text-4xl font-black flex-shrink-0 border-4 border-orange-500/50 shadow-[0_20px_40px_rgba(244,121,32,0.4)] relative z-10 group-hover:scale-105 transition-transform duration-500" style={{ background: 'linear-gradient(135deg, #003087, #f47920)' }}>
              {initials}
            </div>

            <div className="flex-1 text-center md:text-left relative z-10">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                  <h1 className="text-3xl font-black text-white drop-shadow-md tracking-tight">{user?.name || p.name}</h1>
                  <span className="w-fit mx-auto md:mx-0 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-[10px] font-black uppercase tracking-widest">
                      {role === 'LEADER' ? 'Team Leader' : 'Team Member'}
                  </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-white/50 text-sm font-bold">
                <div className="flex items-center gap-3 justify-center md:justify-start"><Hash className="w-4 h-4 text-orange-500" /> {p.rollNo}</div>
                <div className="flex items-center gap-3 justify-center md:justify-start"><Building2 className="w-4 h-4 text-orange-500" /> {p.college}</div>
                <div className="flex items-center gap-3 justify-center md:justify-start"><Briefcase className="w-4 h-4 text-orange-500" /> {p.branch}</div>
                <div className="flex items-center gap-3 justify-center md:justify-start"><TrendingUp className="w-4 h-4 text-orange-500" /> CGPA: {p.cgpa}</div>
              </div>
            </div>

            <div className="px-6 py-3 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest shadow-inner relative z-10">
              <ShieldCheck className="w-5 h-5" /> Identity Verified
            </div>
          </div>

          <div className="bg-card rounded-[48px] border border-white/[0.08] p-12 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none">
                <Lock className="w-48 h-48 text-orange-500" />
            </div>

            <div className="flex items-center justify-between mb-12">
              <h2 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Personal Information Matrix</h2>
              <div className="flex items-center gap-2 text-[10px] font-black text-orange-500/50 uppercase tracking-[0.2em] bg-orange-500/5 px-4 py-2 rounded-full border border-orange-500/10">
                <Lock className="w-3 h-3" /> Encrypted Data Node
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {[
                { label: 'Contact Email', val: p.email, icon: <Mail />, color: 'sky' },
                { label: 'Personal Phone', val: p.phone, icon: <Phone />, color: 'emerald' },
                { label: 'Parental Signal', val: p.parent, icon: <Phone />, color: 'rose' },
                { label: 'Date of Birth', val: p.dob, icon: <Calendar />, color: 'orange' },
                { label: 'Department', val: p.dept, icon: <Building2 />, color: 'indigo' },
                { label: 'Academic Branch', val: p.branch, icon: <Briefcase />, color: 'sky' },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-5 group">
                  <div className={`w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-white/20 group-hover:bg-orange-500 group-hover:text-white transition-all shadow-lg`}>
                    {React.cloneElement(f.icon as React.ReactElement, { className: 'w-5 h-5' })}
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-1 group-hover:text-orange-500 transition-colors">{f.label}</div>
                    <div className="text-base font-black text-white tracking-tight">{f.val}</div>
                  </div>
                </div>
              ))}
              <div className="col-span-1 md:col-span-2 flex flex-col gap-4 pt-6 border-t border-white/[0.05]">
                <div className="flex items-center gap-3 text-[10px] font-black text-white/30 uppercase tracking-widest">
                    <MapPin className="w-4 h-4 text-orange-500" /> Residential Node
                </div>
                <div className="text-base font-bold text-white/80 bg-white/[0.02] p-6 rounded-3xl border border-white/[0.05] leading-relaxed italic">
                    {p.address}
                </div>
              </div>
            </div>
          </div>
      </div>
    </AppLayout>
  );
};

export default StudentProfile;
