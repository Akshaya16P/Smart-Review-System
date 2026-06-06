import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { mockTeams, mockReviews, mockDocuments, mockComments } from '@/data/mockData';
import { STAGE_NAMES } from '@/constants';
import { useParams, useNavigate } from 'react-router-dom';
import BackButton from '@/components/BackButton';
import { Users, FileText, Calendar, Award, MessageSquare, Download, ChevronRight } from 'lucide-react';

const PanelGuideReport: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const team = mockTeams.find(t => t.team_id === Number(teamId));
  const teamReviews = mockReviews.filter(r => r.team_id === Number(teamId)).sort((a, b) => a.stage - b.stage);
  const teamDocs = mockDocuments.filter(d => d.team_id === Number(teamId));
  const teamComments = mockComments.filter(c => c.team_id === Number(teamId));
  const completedReviews = teamReviews.filter(r => r.stage <= 4);
  const avgMarks = completedReviews.length > 0 ? Math.round(completedReviews.reduce((s, r) => s + r.marks, 0) / completedReviews.length) : 0;

  if (!team) {
    return (
      <AppLayout>
        <PageHeader title="Team Not Found" breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard', path: '/panel/dashboard' }, { label: 'Team' }]} />
        <div className="bg-card rounded-lg border border-border p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Team not found.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <BackButton />
      <PageHeader
        title={`Guide Report — ${team.project_title}`}
        breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard', path: '/panel/dashboard' }, { label: `Team ${team.team_id}` }, { label: 'Guide Report' }]}
      />

      {/* Action Bar */}
      <div className="flex justify-end mb-4">
        <button onClick={() => navigate(`/panel/teams/${teamId}/evaluate`)}
          className="px-5 py-2 bg-gold text-gold-foreground font-semibold text-sm rounded-md hover:opacity-90">
          Proceed to Evaluation →
        </button>
      </div>

      {/* Team Header */}
      <div className="bg-navy rounded-lg p-5 mb-4 text-white">
        <p className="text-xs text-white/60">Team {team.team_id}</p>
        <h2 className="text-lg font-bold mt-1">{team.project_title}</h2>
        <p className="text-sm text-white/70 mt-1">Guide: {team.guide_name} · {team.members.length} Members</p>
        <div className="mt-2"><StatusBadge status={`Stage ${team.stage} — ${STAGE_NAMES[team.stage - 1]}`} variant="warning" /></div>
      </div>

      {/* Guide Average */}
      <div className="bg-gold/10 border border-gold/20 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-3">
          <Award className="w-5 h-5 text-gold-foreground" />
          <span className="text-sm font-semibold text-gold-foreground">Guide Average: {avgMarks}/100 across {completedReviews.length} completed stages</span>
        </div>
        <div className="flex gap-4 mt-2">
          {completedReviews.map(r => (
            <span key={r.stage} className="text-xs text-gold-foreground">S{r.stage}: {r.marks}</span>
          ))}
        </div>
      </div>

      {/* Stage Reviews */}
      <div className="space-y-3 mb-6">
        <h3 className="text-sm font-semibold text-navy">Stage Reviews</h3>
        {STAGE_NAMES.map((name, idx) => {
          const stageNum = idx + 1;
          const review = teamReviews.find(r => r.stage === stageNum);
          if (!review) {
            return (
              <div key={idx} className="bg-muted rounded-lg border border-border p-4 opacity-50">
                <p className="text-sm font-medium text-muted-foreground">Stage {stageNum} — {name}</p>
                <p className="text-xs text-muted-foreground">Not yet reviewed</p>
              </div>
            );
          }
          return (
            <div key={idx} className="bg-card rounded-lg border border-border p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-navy/10 flex items-center justify-center text-navy font-bold text-sm">{stageNum}</div>
                  <div>
                    <p className="text-sm font-semibold text-navy">Stage {stageNum} — {name}</p>
                    <p className="text-xs text-muted-foreground">{review.date} · {review.reviewer}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-navy">{review.marks}</span>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
              </div>
              <p className="text-sm text-foreground mt-3 italic border-l-2 border-navy/20 pl-3">{review.remarks}</p>
            </div>
          );
        })}
      </div>

      {/* Documents */}
      {teamDocs.length > 0 && (
        <div className="bg-card rounded-lg border border-border mb-6">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-navy">Submitted Documents</h3>
          </div>
          {teamDocs.map(doc => (
            <div key={doc.doc_id} className="flex items-center gap-3 p-4 border-b border-border last:border-0 hover:bg-table-hover">
              <FileText className="w-4 h-4 text-navy" />
              <span className="text-sm flex-1">{doc.file_path}</span>
              <StatusBadge status={`${doc.similarity_score}%`} variant={doc.similarity_score > 60 ? 'danger' : 'success'} />
              <span className="text-xs text-muted-foreground">{doc.upload_date}</span>
            </div>
          ))}
        </div>
      )}

      {/* Comments (read-only) */}
      <div className="bg-card rounded-lg border border-border mb-6">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-navy">Guide–Student Communication</h3>
          <span className="text-xs text-muted-foreground">🔒 Read only</span>
        </div>
        <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
          {teamComments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No messages</p>
          ) : teamComments.map(c => (
            <div key={c.id} className={`flex ${c.sender_role === 'guide' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-lg px-4 py-2.5 ${c.sender_role === 'guide' ? 'bg-navy text-white' : 'bg-muted text-foreground'}`}>
                <p className={`text-[10px] font-semibold mb-0.5 ${c.sender_role === 'guide' ? 'text-white/70' : 'text-muted-foreground'}`}>{c.sender_name}</p>
                <p className="text-sm">{c.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <button onClick={() => navigate(`/panel/teams/${teamId}/evaluate`)}
        className="w-full py-3 bg-gold text-gold-foreground font-semibold text-sm rounded-lg hover:opacity-90">
        Proceed to Final Evaluation →
      </button>
    </AppLayout>
  );
};

export default PanelGuideReport;
