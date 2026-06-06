import React from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import StatusBadge from '@/components/StatusBadge';
import { STAGE_NAMES } from '@/constants';
import { Users, FileText, Calendar, Award } from 'lucide-react';
import { useTeam } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { useStudents } from '@/hooks/useStudents';
import { useDocuments } from '@/hooks/use-documents';

const TeamReviewDetail: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { team, isLoading: teamLoading } = useTeam(teamId);
  const { reviews, isLoading: reviewsLoading } = useReviews();
  const { students } = useStudents();
  const { documents } = useDocuments();

  const teamReviews = reviews
    .filter(r => (typeof r.team_id === 'string' ? r.team_id : r.team_id?._id) === teamId)
    .sort((a, b) => a.stage - b.stage);

  const members = team && students.filter(s => 
    team.members?.some((m: any) => {
        const mId = typeof m === 'string' ? m : (m._id || m.id);
        return mId === s._id || mId === s.id;
    })
  );

  const teamDocs = (documents || []).filter(d => 
    (typeof d.team_id === 'string' ? d.team_id : d.team_id?._id) === teamId
  );

  if (teamLoading || reviewsLoading) return <AppLayout><div className="p-12 text-center text-muted-foreground animate-pulse">Synchronizing Project Dossier...</div></AppLayout>;
  if (!team) return <AppLayout><div className="p-12 text-center text-muted-foreground">Team not found</div></AppLayout>;

  return (
    <AppLayout>
      <BackButton />
      <PageHeader title={team.project_title || team.projectTitle}
        breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Monitor Reviews', path: '/admin/monitor-reviews' }, { label: `Team ${team.displayId || teamId}` }]} />

      {/* Team Info */}
      <div className="bg-card rounded-lg border border-border p-5 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Team {team.displayId || teamId} · Guide: {team.guide || 'Unassigned'}</p>
            <h2 className="text-lg font-bold text-navy mt-0.5">{team.project_title || team.projectTitle}</h2>
          </div>
          <StatusBadge status={`Stage ${team.stage} — ${STAGE_NAMES[(team.stage || 1) - 1]}`} variant="info" />
        </div>
        <div className="flex gap-4 mt-3">
          {(members || []).map(m => (
            <div key={m._id || m.id} className="flex items-center gap-2 text-xs">
              <div className="w-6 h-6 rounded-full bg-navy/10 flex items-center justify-center text-[10px] font-bold text-navy">
                {m.name?.split(' ').map((w: string) => w[0]).join('') || '?'}
              </div>
              {m.name}
            </div>
          ))}
        </div>
      </div>

      {/* Reviews */}
      <h3 className="text-sm font-semibold text-navy mb-3">Review History</h3>
      <div className="space-y-3 mb-6">
        {(teamReviews || []).map(r => (
          <div key={r._id || r.review_id} className="bg-card rounded-lg border border-border p-5 flex items-start gap-4">
            <div className="w-14 h-14 rounded-lg bg-navy/10 flex flex-col items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-navy">{r.marks}</span>
              <span className="text-[10px] text-muted-foreground">/100</span>
            </div>
            <div className="flex-1">
              <StatusBadge status={`Stage ${r.stage} — ${STAGE_NAMES[(r.stage || 1) - 1]}`} variant="info" />
              <p className="text-sm text-foreground mt-2">{r.remarks}</p>
              <p className="text-xs text-muted-foreground mt-1"><Calendar className="w-3 h-3 inline mr-1" />{new Date(r.created_at || r.date).toLocaleDateString()} · {r.reviewer_name || r.reviewer}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Documents */}
      {teamDocs.length > 0 && (
        <div className="bg-card rounded-lg border border-border">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-navy">Documents</h3>
          </div>
          {teamDocs.map(doc => (
            <div key={doc._id || doc.doc_id} className="flex items-center gap-3 p-4 border-b border-border last:border-0">
              <FileText className="w-4 h-4 text-navy" />
              <span className="text-sm flex-1">{doc.name || doc.file_path}</span>
              <StatusBadge status={`${doc.similarity_score || 0}%`} variant={(doc.similarity_score || 0) > 60 ? 'danger' : 'success'} />
              <span className="text-xs text-muted-foreground">{new Date(doc.created_at || doc.upload_date).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default TeamReviewDetail;
