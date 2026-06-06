import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { 
  ShieldAlert, 
  User, 
  Clock, 
  Activity, 
  FileText, 
  Loader2, 
  AlertCircle,
  Database,
  History
} from 'lucide-react';
import { format } from 'date-fns';

interface AuditLog {
  _id: string;
  action: string;
  userId: {
    name: string;
    email: string;
    role: string;
  } | string;
  entityId: string;
  metadata?: any;
  timestamp: string;
}

const AdminAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/audit');
        setLogs(res.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const getActionColor = (action: string) => {
    const a = action.toUpperCase();
    if (a.includes('LOGIN')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (a.includes('DELETE')) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (a.includes('CREATE') || a.includes('UPLOAD')) return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
    if (a.includes('UPDATE')) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  };

  return (
    <AppLayout>
      <PageHeader 
        title="Security Audit Trail" 
        breadcrumbs={[{ label: 'Dashboard', path: '/admin/dashboard' }, { label: 'Audit Logs' }]} 
      />

      <div className="space-y-6 pb-20">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-card p-6 rounded-3xl border border-white/5 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-[0_0_15px_rgba(244,121,32,0.1)]">
                 <History className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Total Events</p>
                 <p className="text-2xl font-black text-white">{logs.length}</p>
              </div>
           </div>
           <div className="bg-card p-6 rounded-3xl border border-white/5 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                 <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Active Monitoring</p>
                 <p className="text-2xl font-black text-white">ENABLED</p>
              </div>
           </div>
           <div className="bg-card p-6 rounded-3xl border border-white/5 flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.1)]">
                 <Database className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Retention</p>
                 <p className="text-2xl font-black text-white">90 DAYS</p>
              </div>
           </div>
        </div>

        {/* Audit Table */}
        <div className="bg-card rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <Activity className="w-6 h-6 text-orange-500" />
                <h2 className="text-xl font-black text-white tracking-tight">System Events</h2>
             </div>
             <button className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white/60 text-xs font-bold hover:bg-white/[0.08] transition-all">
                Export History
             </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Timestamp</th>
                  <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Action</th>
                  <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">User</th>
                  <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Reference ID</th>
                  <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                   <tr>
                      <td colSpan={5} className="py-20 text-center">
                         <Loader2 className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-4" />
                         <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Accessing Audit Vault...</p>
                      </td>
                   </tr>
                ) : error ? (
                   <tr>
                      <td colSpan={5} className="py-20 text-center">
                         <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
                         <p className="text-red-400 font-bold uppercase tracking-widest text-xs">{error}</p>
                      </td>
                   </tr>
                ) : logs.length === 0 ? (
                   <tr>
                      <td colSpan={5} className="py-20 text-center text-white/20 font-bold uppercase tracking-widest">No audit records found.</td>
                   </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log._id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <Clock className="w-4 h-4 text-white/20" />
                           <span className="text-xs text-white/50 font-medium">
                              {format(new Date(log.timestamp), 'MMM dd, HH:mm:ss')}
                           </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getActionColor(log.action)}`}>
                           {log.action}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-black text-white/40 border border-white/10">
                               {typeof log.userId === 'object' ? log.userId.name[0] : 'U'}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-white leading-none">
                                  {typeof log.userId === 'object' ? log.userId.name : 'Unknown User'}
                               </p>
                               <p className="text-[10px] text-white/30 font-medium mt-1">
                                  {typeof log.userId === 'object' ? log.userId.role : 'N/A'}
                               </p>
                            </div>
                         </div>
                      </td>
                      <td className="px-8 py-6">
                         <span className="text-[10px] font-mono text-white/30 bg-white/[0.03] px-2 py-1 rounded border border-white/5">
                            {log.entityId || 'N/A'}
                         </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                         <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-orange-500/20 hover:border-orange-500/30 transition-all opacity-0 group-hover:opacity-100">
                            <FileText className="w-4 h-4" />
                         </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminAuditLogs;
