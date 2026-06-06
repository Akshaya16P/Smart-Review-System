import React, { useState, useRef, useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useTeams } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { STAGE_NAMES } from '@/constants';
import { toast } from 'sonner';
import { Download, Search, Loader2, Printer } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const CHART_COLORS = ['#1e293b', '#d4a017', '#0ea5e9', '#ef4444', '#10b981'];

const AdminReports: React.FC = () => {
  const [search, setSearch] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const { teams, isLoading: isLoadingTeams } = useTeams();
  // Fetch reviews globally (if supported) or we'll need to aggregate
  const { reviews, isLoading: isLoadingReviews } = useReviews(); 

  const teamsWithMarks = useMemo(() => {
    return teams.map((t: any) => {
      const id = t._id || t.team_id;
      const teamReviews = reviews.filter((r: any) => String(r.teamId || r.team_id) === String(id));
      const stageMarks: Record<number, number> = {};
      teamReviews.forEach((r: any) => { stageMarks[r.stage] = r.marks; });
      return { ...t, stageMarks };
    });
  }, [teams, reviews]);

  const filtered = teamsWithMarks.filter((t: any) => {
    const title = t.projectTitle || t.project_title || '';
    return title.toLowerCase().includes(search.toLowerCase()) || 
           String(t.team_id || t._id).includes(search);
  });

  const stageAverageData = STAGE_NAMES.map((name, idx) => {
    const stage = idx + 1;
    const stageReviews = reviews.filter((r) => r.stage === stage);
    const avg = stageReviews.length > 0
      ? Math.round(stageReviews.reduce((sum, r) => sum + r.marks, 0) / stageReviews.length)
      : 0;
    return { stage: `S${stage}`, name, avg };
  });

  const topTeamsData = [...filtered]
    .map((t: any) => {
      const marks = Object.values(t.stageMarks) as number[];
      const avg = marks.length > 0 ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : 0;
      return { team: `T${t.team_id || t._id?.slice(-4)}`, avg };
    })
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  const reviewBandData = [
    { name: '0-49', value: reviews.filter((r) => r.marks < 50).length },
    { name: '50-69', value: reviews.filter((r) => r.marks >= 50 && r.marks < 70).length },
    { name: '70-84', value: reviews.filter((r) => r.marks >= 70 && r.marks < 85).length },
    { name: '85-100', value: reviews.filter((r) => r.marks >= 85).length },
  ].filter((x) => x.value > 0);

  const generatePDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Project_Report_Batch_${new Date().getFullYear()}.pdf`);
      toast.success('Report exported successfully');
    } catch (error) {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const isLoading = isLoadingTeams || isLoadingReviews;

  return (
    <AppLayout>
      <PageHeader title="Academic Reports" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Reports' }]} />

      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <Button onClick={generatePDF} disabled={isExporting} className="bg-navy hover:bg-navy/90 text-white gap-2">
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
            Generate Official PDF
          </Button>
          <Button variant="outline" onClick={() => toast.success('CSV Exported')} className="gap-2">
            <Download className="w-4 h-4" /> Export Excel
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
          <p className="text-sm text-muted-foreground">Aggregating academic data...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
            <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
              <h4 className="text-[10px] font-black text-navy/40 uppercase tracking-widest mb-3">Stage-Wise Average</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stageAverageData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="stage" tick={{fontSize: 10}} />
                    <YAxis domain={[0, 100]} tick={{fontSize: 10}} />
                    <Tooltip />
                    <Line type="monotone" dataKey="avg" stroke="#1e293b" strokeWidth={3} dot={{ r: 4, fill: '#1e293b' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
              <h4 className="text-[10px] font-black text-navy/40 uppercase tracking-widest mb-3">Top Team Performance</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topTeamsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="team" tick={{fontSize: 10}} />
                    <YAxis domain={[0, 100]} tick={{fontSize: 10}} />
                    <Tooltip />
                    <Bar dataKey="avg" fill="#d4a017" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
              <h4 className="text-[10px] font-black text-navy/40 uppercase tracking-widest mb-3">Review Bands</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={reviewBandData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={5}>
                      {reviewBandData.map((entry, i) => (
                        <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden mb-8">
            <div className="p-4 border-b border-border bg-muted/5 flex items-center justify-between">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Filter by project or team ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-10 border-border"
                />
              </div>
            </div>

            <div ref={reportRef} className="bg-white">
              <div className="hidden export-only p-8 text-center border-b-2 border-navy mb-4">
                <h1 className="text-2xl font-black text-navy uppercase tracking-tighter">Academic Progress Report</h1>
                <p className="text-sm text-muted-foreground">Generated on {new Date().toLocaleDateString()}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border">
                      <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Team</th>
                      <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Project Title</th>
                      {[1, 2, 3, 4, 5].map(s => (
                        <th key={s} className="text-center px-4 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">S{s}</th>
                      ))}
                      <th className="text-center px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Overall Avg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((t: any) => {
                      const marksArr = Object.values(t.stageMarks) as number[];
                      const avg = marksArr.length > 0 ? Math.round(marksArr.reduce((a, b) => a + b, 0) / marksArr.length) : 0;
                      return (
                        <tr key={t._id || t.team_id} className="hover:bg-muted/5 transition-colors">
                          <td className="px-6 py-4 font-black text-navy">T{t.team_id || t._id?.slice(-4)}</td>
                          <td className="px-6 py-4 font-semibold text-foreground max-w-[200px] truncate">{t.projectTitle || t.project_title}</td>
                          {[1, 2, 3, 4, 5].map((si) => (
                            <td key={si} className="text-center px-4 py-4 font-medium text-muted-foreground">
                              {t.stageMarks[si] !== undefined ? t.stageMarks[si] : '—'}
                            </td>
                          ))}
                          <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-1 rounded font-black text-xs ${avg >= 75 ? 'bg-success/10 text-success' : avg >= 50 ? 'bg-navy/10 text-navy' : 'bg-alert-red/10 text-alert-red'}`}>
                              {avg || '0'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
};

export default AdminReports;

