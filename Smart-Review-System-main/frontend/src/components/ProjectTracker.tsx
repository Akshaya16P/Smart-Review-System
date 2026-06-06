import React from 'react';
import { Link } from 'react-router-dom';
import { STAGE_NAMES } from '@/constants';
import { Check, Circle, CheckCircle2 } from 'lucide-react';

interface ProjectTrackerProps {
  teams: any[];
  title?: string;
  showAllCaughtUp?: boolean;
}

const ProjectTracker: React.FC<ProjectTrackerProps> = ({ teams = [], title = "PROJECT STATUS OVERVIEW", showAllCaughtUp = true }) => {
  // Calculate counts for each stage
  const stageCounts = Array(STAGE_NAMES.length).fill(0).map((_, i) => {
    return teams.filter(t => (t.stage || 1) === i + 1).length;
  });

  const allCaughtUp = teams.length > 0 && teams.every(t => t.status === 'Completed' || (t.stage || 1) === STAGE_NAMES.length);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Top Stepper Tracker */}
      <div className="flex flex-wrap items-center justify-between gap-y-8 px-4 py-8 bg-black/20 rounded-3xl border border-white/[0.05]">
        {STAGE_NAMES.map((name, i) => {
          const count = stageCounts[i];
          const isActive = count > 0;
          return (
            <div key={name} className="flex flex-col items-center group relative min-w-[100px] flex-1">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3 group-hover:text-primary transition-colors">
                {name}
              </span>
              <div className="relative flex items-center w-full">
                {/* Line connector */}
                {i < STAGE_NAMES.length - 1 && (
                  <div className="absolute left-1/2 right-[-50%] h-[2px] bg-gradient-to-r from-white/10 to-transparent z-0" />
                )}
                
                <div className={`
                  relative z-10 w-12 h-12 rounded-full flex items-center justify-center text-sm font-black transition-all duration-500
                  ${isActive 
                    ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(255,165,0,0.4)] scale-110' 
                    : 'bg-white/5 text-white/20 border border-white/10 group-hover:border-white/20'}
                `}>
                  {i + 1}
                  {isActive && <div className="absolute -inset-1 rounded-full border-2 border-primary/50 animate-ping opacity-20" />}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-white/10'}`} />
                <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-white/20'}`}>{count}</span>
                <div className="w-2 h-2 rounded-full bg-white/10 ml-1" />
                <span className="text-sm font-bold text-white/20">0</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* All caught up alert */}
      {showAllCaughtUp && allCaughtUp && (
        <div className="flex items-center gap-4 p-6 bg-green-500/5 border border-green-500/10 rounded-2xl">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-white tracking-tight">All caught up</h4>
            <p className="text-sm text-white/40">No teams waiting for your review right now.</p>
          </div>
        </div>
      )}

      {/* Status Overview Table */}
      <div className="bg-card rounded-3xl border border-white/[0.05] overflow-hidden shadow-2xl shadow-black/50">
        <div className="px-8 py-6 border-b border-white/[0.05] flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary/80 flex items-center gap-3">
            <div className="w-1.5 h-4 bg-primary rounded-full shadow-[0_0_8px_rgba(255,165,0,0.6)]" />
            {title}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.01]">
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-white/40">ID</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-white/40">Project Title</th>
                {STAGE_NAMES.map(name => (
                  <th key={name} className="px-4 py-5 text-center text-[10px] font-black uppercase tracking-widest text-white/40">{name.split(' ')[0]}</th>
                ))}
                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-white/40">Report</th>
                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-white/40">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {teams.map((team, index) => {
                const currentStage = team.stage || 1;
                const progress = Math.round((currentStage / STAGE_NAMES.length) * 100);
                const rowKey = team.id || team._id || `team-row-${index}`;
                return (
                  <tr key={rowKey} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6 font-black text-primary/80 text-sm tracking-tight group-hover:text-primary transition-colors uppercase">
                      {team.team_id 
                        ? `PS-${String(team.team_id).padStart(3, '0')}` 
                         : (team._id ? `PS-${team._id.slice(-3).toUpperCase()}` : 'N/A')}
                    </td>
                    <td className="px-8 py-6 font-bold text-white/90 text-sm min-w-[200px]">
                      {team.project_title || team.projectTitle || 'Untitled Project'}
                    </td>
                    {STAGE_NAMES.map((_, i) => {
                      const isCompleted = currentStage > i;
                      const isCurrent = currentStage === i + 1;
                      return (
                        <td key={i} className="px-4 py-6 text-center">
                          <div className="flex justify-center">
                            {isCompleted ? (
                              <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
                                <Check className="w-4 h-4" />
                              </div>
                            ) : (
                              <div className={`w-8 h-8 rounded-lg border border-white/5 flex items-center justify-center ${isCurrent ? 'bg-white/5 border-white/10' : 'opacity-20'}`}>
                                <Circle className="w-3 h-3 text-white/40" />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-8 py-6 text-right">
                      {team.project_id && (
                        <Link to={`/reports/${team.project_id}`} className="text-[10px] font-black text-sky-400 hover:underline uppercase tracking-widest">
                          View
                        </Link>
                      )}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-sm font-black text-primary shadow-primary/20 drop-shadow-sm">
                        {progress}%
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
  );
};

export default ProjectTracker;
