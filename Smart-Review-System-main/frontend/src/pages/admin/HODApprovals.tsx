import React from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useApprovals } from '@/hooks/useApprovals';
import { useTeams } from '@/hooks/use-teams';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, Loader2, FileCheck, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const HODApprovals: React.FC = () => {
  const navigate = useNavigate();
  const { approvals, isLoading, reviewApprovalAsync } = useApprovals();
  const { teams } = useTeams();

  const pendingApprovals = approvals.filter((a: any) => a.status === 'Pending');
  const approvedCount = approvals.filter((a: any) => a.status === 'Approved').length;

  const handleQuickApprove = async (approvalId: string) => {
    try {
      await reviewApprovalAsync({ id: approvalId, data: { status: 'Approved', comment: 'Quick Approved by HOD' } });
      toast.success('Request approved successfully');
    } catch (err) {
      toast.error('Failed to approve request');
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Executive Approvals" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Approvals' }]} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-border border-l-4 border-l-alert-red p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-1">Awaiting Action</p>
              <p className="text-3xl font-black text-alert-red">{pendingApprovals.length}</p>
            </div>
            <Clock className="w-5 h-5 text-alert-red/20" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border border-l-4 border-l-success p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-1">Completed Reviews</p>
              <p className="text-3xl font-black text-success">{approvedCount}</p>
            </div>
            <CheckCircle className="w-5 h-5 text-success/20" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border border-l-4 border-l-navy p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-1">Total Requests</p>
              <p className="text-3xl font-black text-navy">{approvals.length}</p>
            </div>
            <FileCheck className="w-5 h-5 text-navy/20" />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
          <p className="text-sm text-muted-foreground font-medium">Syncing approval queue...</p>
        </div>
      ) : pendingApprovals.length === 0 ? (
        <div className="bg-white rounded-xl border border-border border-dashed p-16 text-center shadow-inner">
          <div className="w-16 h-16 bg-success/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success/40" />
          </div>
          <h3 className="text-lg font-bold text-navy mb-1">All Clear!</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">There are no pending evaluation approvals at this time. Great job staying updated!</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/5 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-navy" />
            <h3 className="text-xs font-black text-navy uppercase tracking-widest">Pending Evaluation Queue</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Source</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Type</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Requested By</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Submission Date</th>
                  <th className="text-right px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pendingApprovals.map((a: any) => (
                  <tr key={a._id} className="hover:bg-muted/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-navy/5 flex items-center justify-center font-bold text-navy text-xs">
                          {a.targetType.charAt(0)}
                        </div>
                        <span className="font-bold text-foreground">ID: {a.targetId?.slice(-6) || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={a.targetType} variant="info" />
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">{a.requestedBy?.name || 'System'}</p>
                      <p className="text-[10px] text-muted-foreground font-bold">{a.requestedBy?.role?.toUpperCase()}</p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground font-medium">
                      {new Date(a.created_at || a.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-[11px] font-bold border-navy text-navy hover:bg-navy/5"
                          onClick={() => navigate(`/admin/approvals/${a._id}`)}
                        >
                          Details
                        </Button>
                        <Button 
                          size="sm" 
                          className="h-8 text-[11px] font-bold bg-gold text-gold-foreground hover:bg-gold/90 shadow-sm"
                          onClick={() => handleQuickApprove(a._id)}
                        >
                          Approve
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default HODApprovals;

