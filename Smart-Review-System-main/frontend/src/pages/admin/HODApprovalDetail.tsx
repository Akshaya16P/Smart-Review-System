import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import StatusBadge from '@/components/StatusBadge';
import { STAGE_NAMES } from '@/constants';
import { toast } from 'sonner';
import { Award, Calendar } from 'lucide-react';
import { useReviews } from '@/hooks/use-reviews';
import { useTeams } from '@/hooks/use-teams';

const HODApprovalDetail: React.FC = () => {
  const { reviewId } = useParams<{ reviewId: string }>();
  const navigate = useNavigate();
  const { reviews, isLoading: reviewsLoading } = useReviews();
  const { teams, isLoading: teamsLoading } = useTeams();
  
  const review = reviews.find(r => r._id === reviewId || String(r.review_id) === reviewId);

  if (reviewsLoading || teamsLoading) return <AppLayout><div className="p-12 text-center text-muted-foreground animate-pulse">Loading Review...</div></AppLayout>;
  if (!review) return <AppLayout><div className="p-12 text-center text-muted-foreground">Review not found</div></AppLayout>;

  const reviewTeamId = typeof review.team_id === 'string' ? review.team_id : review.team_id._id;
  const team = teams.find(t => t._id === reviewTeamId);
  const guideReviews = reviews.filter(r => (typeof r.team_id === 'string' ? r.team_id : r.team_id._id) === reviewTeamId && r.stage <= 4);

  const handleApprove = () => {
    if (window.confirm('Approve and publish these marks? Students will be notified.')) {
      review.is_published = true;
      toast.success(`Marks for Team #${review.team_id} published successfully!`);
      navigate('/admin/approvals');
    }
  };

  const handleReject = () => {
    const reason = window.prompt('Reason for rejection:');
    if (reason) {
      toast.success('Rejection sent to panel member');
      navigate('/admin/approvals');
    }
  };

  return (
    <AppLayout>
      <BackButton />
      <PageHeader title={`Approval — ${team?.project_title || 'Team'}`}
        breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Approvals', path: '/admin/approvals' }, { label: `Review #${reviewId}` }]} />

      {/* Guide Reviews Summary */}
      <div className="bg-card rounded-lg border border-border p-5 mb-4">
        <h3 className="text-sm font-semibold text-navy mb-3">Guide Review Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {guideReviews.map(r => (
            <div key={r.stage} className="bg-navy/5 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase">{STAGE_NAMES[r.stage - 1]}</p>
              <p className="text-xl font-bold text-navy mt-1">{r.marks}</p>
              <p className="text-[10px] text-muted-foreground">{r.date}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Panel Evaluation */}
      <div className="bg-card rounded-lg border border-border border-l-4 border-l-gold p-5 mb-4">
        <h3 className="text-sm font-semibold text-navy mb-3">Panel Evaluation</h3>
        <div className="grid grid-cols-3 gap-4 text-center mb-4">
          <div><p className="text-xs text-muted-foreground">Marks</p><p className="text-3xl font-bold text-navy">{review.marks}</p></div>
          <div><p className="text-xs text-muted-foreground">Reviewer</p><p className="text-sm font-medium text-navy mt-1">{review.reviewer}</p></div>
          <div><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium text-navy mt-1">{review.date}</p></div>
        </div>
        <p className="text-sm text-foreground border-l-2 border-gold pl-3 italic">{review.remarks}</p>
      </div>

      {/* Decision */}
      <div className="bg-card rounded-lg border border-border p-5">
        <h3 className="text-sm font-semibold text-navy mb-4">Decision</h3>
        <div className="flex gap-3">
          <button onClick={handleApprove} className="flex-1 py-3 bg-gold text-gold-foreground font-semibold text-sm rounded-lg hover:opacity-90">
            APPROVE & PUBLISH
          </button>
          <button onClick={handleReject} className="flex-1 py-3 bg-alert-red/10 text-alert-red font-semibold text-sm rounded-lg border border-alert-red/20 hover:bg-alert-red/20">
            REJECT — Request Re-evaluation
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

export default HODApprovalDetail;
