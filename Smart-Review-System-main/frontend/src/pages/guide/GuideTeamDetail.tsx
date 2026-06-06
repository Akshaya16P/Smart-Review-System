import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import StatusBadge from '@/components/StatusBadge';
import { useTeam } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { STAGE_NAMES } from '@/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, FileText, MessageSquare, Download, Calendar, Award } from 'lucide-react';

const GuideTeamDetail: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { user } = useAuthStore();
  const { team, isLoading: teamLoading } = useTeam(teamId);
  const { reviews, isLoading: reviewsLoading } = useReviews(teamId);

  const isMentor = user?.role === 'mentor';
  const roleLabel = isMentor ? 'Mentor' : 'Guide';
  const pathPrefix = isMentor ? '/mentor' : '/guide';

  if (teamLoading) {
    return (
      <AppLayout>
        <PageHeader title="Loading Team..." breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard', path: `${pathPrefix}/dashboard` }, { label: 'Team' }]} />
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy"></div>
        </div>
      </AppLayout>
    );
  }

  if (!team) {
    return (
      <AppLayout>
        <PageHeader title="Team Not Found" breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard', path: `${pathPrefix}/dashboard` }, { label: 'Team' }]} />
        <div className="bg-card rounded-[10px] border border-border p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">This team does not exist.</p>
          <Link to={`${pathPrefix}/dashboard`} className="text-navy hover:underline mt-4 inline-block">Back to Dashboard</Link>
        </div>
      </AppLayout>
    );
  }

  const teamReviews = reviews || [];
  const teamDocs = team.documents || [];
  const teamMembers = team.members_details || team.members || [];

  return (
    <AppLayout>
      <BackButton />
      <PageHeader
        title={team.project_title || team.projectTitle}
        breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard', path: `${pathPrefix}/dashboard` }, { label: `Team ${team.team_id || team.id}` }]}
      />

      {/* Team header */}
      <div className="bg-card rounded-[10px] border border-border p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Team {team.team_id || team.id}</p>
          <h2 className="text-lg font-semibold text-navy">{team.project_title || team.projectTitle}</h2>
          <p className="text-sm text-muted-foreground mt-1">{roleLabel}: {team.guide_name || 'Assigned Guide'}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={`Stage ${team.stage} — ${STAGE_NAMES[team.stage - 1]}`} variant="info" />
          <Link to={`${pathPrefix}/teams/${team.team_id || team.id}/review`} className="inline-block px-4 py-2 bg-gold text-gold-foreground font-semibold text-xs rounded-md hover:opacity-90">
            Enter Review
          </Link>
          <Link to={`${pathPrefix}/teams/${team.team_id || team.id}/comments`} className="inline-flex items-center gap-1 px-4 py-2 border border-navy text-navy font-semibold text-xs rounded-md hover:bg-navy/5">
            <MessageSquare className="w-3 h-3" /> Comments
          </Link>
          {team.project_id && (
            <Link to={`/reports/${team.project_id}`} className="inline-flex items-center gap-1 px-4 py-2 border border-sky-500 text-sky-500 font-semibold text-xs rounded-md hover:bg-sky-500/5">
              <FileText className="w-3 h-3" /> View Dossier
            </Link>
          )}
          <button className="inline-flex items-center gap-1 px-4 py-2 border border-navy text-navy font-semibold text-xs rounded-md hover:bg-navy/5">
            <Download className="w-3 h-3" /> Export PDF
          </button>
        </div>
      </div>

      <Tabs defaultValue="members" className="space-y-4">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="reviews">Review History</TabsTrigger>
        </TabsList>

        {/* Members Tab */}
        <TabsContent value="members">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {teamMembers.map((member: any, i: number) => {
              const name = typeof member === 'string' ? member : member.name;
              const studentId = member._id || member.student_id || `member-${i}`;
              return (
                <Card key={studentId} className="border-border rounded-[10px] shadow-none">
                  <CardContent className="p-4">
                    <p className="font-semibold text-sm text-navy">{name}</p>
                    {member.cgpa && (
                      <p className="text-xs text-muted-foreground mt-1">
                        CGPA: <span className={`font-semibold ${member.cgpa >= 8 ? 'text-green-700' : member.cgpa >= 6 ? 'text-blue-700' : 'text-red-700'}`}>{member.cgpa}</span>
                      </p>
                    )}
                    {member.section && <p className="text-xs text-muted-foreground">Section {member.section} · {member.department || ''}</p>}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          {teamDocs.length === 0 ? (
            <div className="bg-card rounded-[10px] border border-border p-12 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No documents uploaded yet.</p>
            </div>
          ) : (
            <div className="bg-card rounded-[10px] border border-border overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="p-3 font-semibold text-navy">File</th>
                    <th className="p-3 font-semibold text-navy">Version</th>
                    <th className="p-3 font-semibold text-navy">Similarity</th>
                    <th className="p-3 font-semibold text-navy">Upload Date</th>
                    <th className="p-3 font-semibold text-navy">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {teamDocs.map((doc: any, i: number) => (
                    <tr key={doc._id || doc.doc_id || `doc-${i}`} className={`border-b border-border hover:bg-[#E8EEF8] ${i % 2 === 1 ? 'bg-[#fafafa]' : ''}`}>
                      <td className="p-3 flex items-center gap-2"><FileText className="w-4 h-4 text-navy" />{doc.file_path || doc.name}</td>
                      <td className="p-3">v{doc.version}</td>
                      <td className="p-3">
                        <StatusBadge
                          status={`${doc.similarity_score}%`}
                          variant={doc.similarity_score > 60 ? 'danger' : doc.similarity_score > 30 ? 'warning' : 'success'}
                        />
                      </td>
                      <td className="p-3 text-muted-foreground">{doc.upload_date}</td>
                      <td className="p-3">{doc.is_latest ? <StatusBadge status="Latest" variant="success" /> : <StatusBadge status="Old" variant="default" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews">
          {teamReviews.length === 0 ? (
            <div className="bg-card rounded-[10px] border border-border p-12 text-center">
              <Award className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No reviews submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {teamReviews.map((r: any, i: number) => (
                <div key={r._id || r.review_id || `review-${i}`} className="bg-card rounded-[10px] border border-border p-5 flex flex-wrap items-start gap-6">
                  <div className="flex-shrink-0 w-16 h-16 rounded-[10px] bg-navy/10 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-navy">{r.marks}</span>
                    <span className="text-[10px] text-muted-foreground">/100</span>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={`Stage ${r.stage} — ${STAGE_NAMES[r.stage - 1]}`} variant="info" />
                    </div>
                    <p className="text-sm text-foreground mt-1">{r.remarks}</p>
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                      <Calendar className="w-3 h-3" />{r.date} · Reviewer: {r.reviewer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
};

export default GuideTeamDetail;
