import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, accent }) => (
  <div className={`bg-card rounded-2xl border border-white/[0.07] p-5 flex items-center gap-4 transition-all duration-300 hover:border-white/[0.2] hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,48,135,0.2)] ${accent ? 'border-l-[6px] border-l-orange-500' : ''}`}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 hover:scale-110 ${accent ? 'bg-orange-500/15 text-orange-400 shadow-[0_0_15px_rgba(244,121,32,0.15)]' : 'bg-blue-900/40 text-sky-400 shadow-[0_0_15px_rgba(0,48,135,0.3)]'}`}>
      {icon}
    </div>
    <div>
      <p className="text-[11px] text-white/50 font-bold uppercase tracking-[0.25em]">{title}</p>
      <p className={`text-2xl md:text-[1.7rem] font-black mt-1 tracking-tight ${accent ? 'text-orange-400 drop-shadow-[0_0_10px_rgba(244,121,32,0.3)]' : 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]'}`}>{value}</p>
    </div>
  </div>
);

export default MetricCard;
