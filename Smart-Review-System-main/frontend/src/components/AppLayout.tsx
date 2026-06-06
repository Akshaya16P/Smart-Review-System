import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/stores/auth-store';
import api from '@/lib/api';
import {
  LayoutDashboard, Users, BookOpen, FileText, Calendar, Bell, LogOut, Settings,
  ClipboardList, Upload, Shuffle, UserCheck, Eye, BarChart3, Archive,
  Send, GraduationCap, MessageSquare, CheckSquare, ListChecks, Star, Scale,
  Menu, X, ChevronLeft, Search, ShieldCheck
} from 'lucide-react';

interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const menusByRole: Partial<Record<string, { section: string; items: MenuItem[] }[]>> = {
  ADMIN: [
    {
      section: 'Overview',
      items: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'Analytics', path: '/admin/analytics', icon: <BarChart3 className="w-5 h-5 text-orange-500" /> },
      ],
    },
    {
      section: 'Management',
      items: [
        { label: 'Batches', path: '/admin/batches', icon: <BookOpen className="w-5 h-5" /> },
        { label: 'Faculty / Guides', path: '/admin/faculty', icon: <UserCheck className="w-5 h-5" /> },
        { label: 'Students', path: '/admin/students', icon: <GraduationCap className="w-5 h-5" /> },
        { label: 'Generate Teams', path: '/admin/generate-teams', icon: <Shuffle className="w-5 h-5" /> },
        { label: 'Assign Guides', path: '/admin/assign-guides', icon: <UserCheck className="w-5 h-5" /> },
        { label: 'Panel Assignment', path: '/admin/panel-assignment', icon: <ClipboardList className="w-5 h-5" /> },
      ],
    },
    {
      section: 'Monitoring',
      items: [
        { label: 'Monitor Reviews', path: '/admin/monitor-reviews', icon: <Eye className="w-5 h-5" /> },
        { label: 'Approvals', path: '/admin/approvals', icon: <CheckSquare className="w-5 h-5" /> },
        { label: 'Reports', path: '/admin/reports', icon: <FileText className="w-5 h-5" /> },
        { label: 'Audit Logs', path: '/admin/audit', icon: <ShieldCheck className="w-5 h-5 text-red-500" /> },
        { label: 'Notifications', path: '/admin/notifications', icon: <Send className="w-5 h-5" /> },
        { label: 'Archive', path: '/admin/archive', icon: <Archive className="w-5 h-5" /> },
      ],
    },
  ],
  GUIDE: [
    {
      section: 'Overview',
      items: [
        { label: 'Dashboard', path: '/guide/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'My Teams', path: '/guide/teams', icon: <Users className="w-5 h-5" /> },
        { label: 'Evaluations', path: '/guide/evaluations', icon: <CheckSquare className="w-5 h-5" /> },
        { label: 'Schedule', path: '/guide/schedule', icon: <Calendar className="w-5 h-5" /> },
        { label: 'Messages', path: '/guide/messages', icon: <MessageSquare className="w-5 h-5" /> },
      ],
    },
    {
      section: 'Management',
      items: [
        { label: 'Notifications', path: '/guide/notifications', icon: <Bell className="w-5 h-5" /> },
      ],
    },
  ],
  TEAM_MEMBER: [
    {
      section: 'Project',
      items: [
        { label: 'Dashboard', path: '/student/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'My Profile', path: '/student/profile', icon: <GraduationCap className="w-5 h-5" /> },
        { label: 'Team Profile', path: '/student/team', icon: <Users className="w-5 h-5" /> },
        { label: 'Documentation', path: '/student/documentation', icon: <Upload className="w-5 h-5 text-orange-500" /> },
        { label: 'Schedule', path: '/student/schedule', icon: <Calendar className="w-5 h-5" /> },
        { label: 'Project Details', path: '/student/implementation', icon: <CheckSquare className="w-5 h-5" /> },
        { label: 'Project Status', path: '/student/requirements', icon: <ListChecks className="w-5 h-5" /> },
      ],
    },
    {
      section: 'Feedback',
      items: [
        { label: 'Feedback', path: '/student/feedback', icon: <Star className="w-5 h-5" /> },
        { label: 'Messages', path: '/student/messages', icon: <MessageSquare className="w-5 h-5" /> },
      ],
    },
  ],
  PANEL: [
    {
      section: 'Evaluation',
      items: [
        { label: 'Dashboard', path: '/panel/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'Notifications', path: '/panel/notifications', icon: <Bell className="w-5 h-5" /> },
      ],
    },
  ],
};

// Map identical roles to simplify menusByRole usage
const roleAliasMap: Record<string, string> = {
  'SUPER_ADMIN': 'ADMIN',
  'ADMIN': 'ADMIN',
  'GUIDE': 'GUIDE',
  'MENTOR': 'GUIDE',
  'TEAM_MEMBER': 'TEAM_MEMBER',
  'STUDENT': 'TEAM_MEMBER',
  'LEADER': 'TEAM_MEMBER',
  'PANEL': 'PANEL',
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, activeBatchName, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  if (!user) return null;

  const menus = menusByRole[roleAliasMap[user.role] || user.role] || [];
  const [unreadCount, setUnreadCount] = useState(0);
  const fetchUnread = () => {
    api.get('/notifications').then(res => {
      const notifs = res.data?.data || [];
      setUnreadCount(notifs.filter((n: any) => !n.isRead).length);
    }).catch(() => setUnreadCount(0));
  };

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000); // Poll every 15 seconds
    return () => clearInterval(interval);
  }, [user.id]);
  const initials = user.name.split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const roleBadge = () => {
    const r = user.role;
    const commonCls = 'text-xs px-3 py-1.5 rounded-full font-bold tracking-wide shadow-sm hover:scale-105 transition-transform cursor-default flex items-center gap-1.5';
    
    const config: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
      'LEADER': { label: 'Leader', icon: <GraduationCap className="w-3.5 h-3.5" />, cls: 'bg-orange-500/15 text-orange-400 border border-orange-500/30' },
      'TEAM_MEMBER': { label: 'Member', icon: <GraduationCap className="w-3.5 h-3.5" />, cls: 'bg-sky-500/15 text-sky-400 border border-sky-500/30' },
      'GUIDE': { label: 'Mentor', icon: <UserCheck className="w-3.5 h-3.5" />, cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
      'ADMIN': { label: 'Admin/HOD', icon: <ShieldCheck className="w-3.5 h-3.5" />, cls: 'bg-red-500/15 text-red-400 border border-red-500/30' },
      'SUPER_ADMIN': { label: 'Super Admin', icon: <ShieldCheck className="w-3.5 h-3.5" />, cls: 'bg-purple-500/15 text-purple-400 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]' },
    };

    const b = config[r] || { label: r, icon: null, cls: 'bg-white/10 text-white/70' };
    return { ...b, fullCls: `${commonCls} ${b.cls}` };
  };

  const badge = roleBadge();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-white/[0.07]">
        <div className="w-12 h-12 rounded-2xl gradient-navy-orange flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(244,121,32,0.3)] transition-transform hover:scale-105 cursor-pointer">
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <p className="text-lg font-extrabold text-white truncate tracking-tight">Smart Review</p>
            <p className="text-[11px] text-white/50 font-medium truncate mt-0.5">System · ACET</p>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        {menus.map((group) => (
          <div key={group.section}>
            {sidebarOpen && (
                <p className="px-4 mb-3 text-[11px] uppercase tracking-[0.16em] text-white/40 font-bold">
                {group.section}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-300 hover:scale-[1.02] ${active
                      ? 'bg-gradient-to-r from-primary/30 to-primary/10 text-white border-l-4 border-primary shadow-[0_4px_20px_rgba(255,165,0,0.15)] font-semibold'
                      : 'text-white/60 hover:bg-white/[0.08] hover:text-white border-l-4 border-transparent font-medium'
                      }`}
                  >
                    <span className={`transition-transform duration-300 ${active ? 'text-orange-400 scale-110' : 'group-hover:scale-110'}`}>{item.icon}</span>
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle (desktop) */}
      <div className="p-3 border-t border-white/[0.07] hidden md:block">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2 text-[11px] text-white/40 hover:text-white/70 transition-colors"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
          {sidebarOpen && <span>Collapse</span>}
        </button>
      </div>

        <div className="p-4 border-t border-white/[0.07] flex flex-col gap-4">
          <div className="flex items-center gap-4 hover:bg-white/[0.02] cursor-pointer transition-colors p-2 rounded-xl">
            <div className="w-10 h-10 rounded-full gradient-navy-orange flex items-center justify-center text-sm font-extrabold text-white flex-shrink-0 shadow-lg">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-white/50 font-medium truncate capitalize mt-0.5">{user.role}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 font-black text-[11px] uppercase tracking-[0.18em] hover:bg-red-500 hover:text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen flex w-full">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0 transition-all duration-300 ${sidebarOpen ? 'w-72' : 'w-20'}`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar border-r border-sidebar-border z-50 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-20 glass border-b border-white/[0.07] flex items-center justify-between px-6 flex-shrink-0 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-white/70 hover:text-white p-2 hover:bg-white/[0.05] rounded-lg transition-colors" onClick={() => setMobileOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            {/* Search bar */}
            <div className="hidden sm:flex items-center relative group">
              <Search className="absolute left-3.5 w-4 h-4 text-white/40 group-focus-within:text-orange-400 transition-colors" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-80 bg-white/[0.04] border border-white/[0.1] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/40 outline-none focus:border-orange-500/50 focus:bg-white/[0.06] transition-all focus:shadow-[0_0_15px_rgba(244,121,32,0.15)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Batch badge */}
            <div className="px-4 py-1.5 rounded-full bg-orange-500/15 text-orange-400 text-xs font-bold border border-orange-500/30 shadow-[0_0_15px_rgba(244,121,32,0.1)]">
              Batch {activeBatchName}
            </div>

            {/* Role badge */}
            <span className={badge.fullCls}>
              {badge.icon}
              {badge.label}
            </span>

            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              <button 
                onClick={() => {
                  const rolePrefix = user.role.toLowerCase().includes('admin') ? 'admin' : 
                                   user.role.toLowerCase().includes('guide') ? 'guide' :
                                   user.role.toLowerCase().includes('panel') ? 'panel' : 'student';
                  navigate(`/${rolePrefix}/notifications`);
                }}
                className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-white/70 hover:text-orange-400 hover:bg-white/[0.08] transition-all hover:scale-110 relative group"
                title="Notifications"
              >
                <Bell className="w-5 h-5 group-hover:animate-ring" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)] border border-[#0c0c0c]" />
                )}
              </button>
            </div>

            {/* Profile */}
            <div className="flex items-center gap-3 cursor-pointer px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.1] hover:bg-white/[0.08] hover:border-white/[0.15] transition-all hover:scale-[1.02]">
              <div className="w-8 h-8 rounded-full gradient-navy-orange flex items-center justify-center text-xs font-extrabold text-white shadow-md">
                {initials}
              </div>
              <span className="text-sm font-bold text-white hidden sm:inline pr-1">{user.name.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 bg-background p-6 md:p-8 overflow-auto page-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
