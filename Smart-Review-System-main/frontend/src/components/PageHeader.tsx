import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, breadcrumbs = [] }) => (
  <div className="mb-8">
    <div className="flex items-center gap-1.5 text-xs font-medium text-white/50 mb-2">
      {breadcrumbs.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="w-4 h-4 text-white/30" />}
          {item.path ? (
            <Link to={item.path} className="hover:text-orange-400 transition-colors">{item.label}</Link>
          ) : (
            <span className="text-white/80">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </div>
    <h1 className="text-2xl md:text-[2rem] font-extrabold text-white tracking-tight">{title}</h1>
  </div>
);

export default PageHeader;
