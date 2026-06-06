import React from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default';
}

const variantClasses: Record<string, string> = {
  success: 'bg-green-500/15 text-green-400 border border-green-500/25',
  warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
  danger: 'bg-red-500/15 text-red-400 border border-red-500/25',
  info: 'bg-sky-500/15 text-sky-400 border border-sky-500/25',
  default: 'bg-white/[0.06] text-white/50 border border-white/[0.1]',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant = 'default' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${variantClasses[variant]}`}>
    {status}
  </span>
);

export default StatusBadge;
