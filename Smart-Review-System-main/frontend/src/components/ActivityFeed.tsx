import React, { useState, useEffect } from 'react';
import { Clock, FileText, CheckCircle2, MessageSquare, AlertCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';

const ActivityFeed: React.FC = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    try {
      const res = await api.get('/activities/recent');
      setActivities(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch activity:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchActivities, 30000);
    return () => clearInterval(interval);
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'review': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'document': return <FileText className="w-4 h-4 text-sky-400" />;
      case 'comment': return <MessageSquare className="w-4 h-4 text-orange-400" />;
      case 'alert': return <AlertCircle className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-white/40" />;
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Scanning Activity...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/40 flex items-center gap-3">
          <div className="w-1.5 h-4 bg-orange-500 rounded-full shadow-[0_0_8px_rgba(244,121,32,0.6)]" />
          Live Command Activity
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-black text-green-500/80 uppercase tracking-widest">Real-time Sync</span>
        </div>
      </div>

      <div className="space-y-4">
        {activities.length > 0 ? (
          activities.map((activity, i) => (
            <div key={activity._id || activity.id || `activity-${i}`} className="group relative flex gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] hover:border-white/[0.1] transition-all animate-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex-shrink-0 mt-1">
                <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  {getIcon(activity.type)}
                </div>
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-sm font-bold text-white/90 leading-relaxed truncate">
                  {activity.message}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-widest flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
                  </span>
                  {activity.metadata?.stage && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20 uppercase tracking-widest">
                      Stage {activity.metadata.stage}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-12 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-white/[0.03]" />
            <p className="text-sm font-bold text-white/20 uppercase tracking-widest">No Recent Activity Recorded</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
