import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { socketService } from '@/services/socket';
import { useAuthStore } from '@/stores/auth-store';
import { useNavigate } from 'react-router-dom';
import { Bell, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

type NotificationItem = {
  _id: string;
  message: string;
  type: 'alert' | 'warning' | 'info' | 'success';
  is_read: boolean;
  link?: string;
  created_at?: string;
};

const iconMap: Record<string, React.ReactNode> = {
  alert: <AlertTriangle className="w-4 h-4 text-alert-red" />,
  warning: <AlertCircle className="w-4 h-4 text-gold-foreground" />,
  info: <Info className="w-4 h-4 text-navy" />,
};

interface NotificationsPageProps {
  roleLabel: string;
  breadcrumbs: { label: string; path?: string }[];
}

const NotificationsPage: React.FC<NotificationsPageProps> = ({ breadcrumbs }) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/notifications');
        setNotifs((data?.data || []).map((item: any) => ({ ...item, _id: item._id || item.id })));
      } catch (error) {
        console.error(error);
        toast.error('Failed to load notifications');
      }
    };

    load();
  }, [user?.id]);

  useEffect(() => {
    const socket = socketService.connect();
    const handleNew = (notification: any) => {
      if (String(notification.user_id) !== String(user?.id)) return;
      setNotifs((current) => [{ ...notification, _id: notification._id || notification.id }, ...current]);
    };

    socketService.onNotification(handleNew);
    return () => {
      socketService.removeNotificationListener(handleNew);
    };
  }, [user?.id]);

  return (
    <AppLayout>
      <PageHeader title="Notifications" breadcrumbs={breadcrumbs} />
      {notifs.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-12 text-center">
          <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No notifications</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border divide-y divide-border">
          {notifs.map(n => (
            <div key={n._id} onClick={() => n.link && navigate(n.link)}
              className={`flex items-start gap-3 p-4 cursor-pointer hover:bg-table-hover transition-colors ${!n.is_read ? 'bg-navy/[0.02]' : ''}`}>
              {iconMap[n.type] || iconMap.info}
              <div className="flex-1">
                <p className={`text-sm ${!n.is_read ? 'font-medium' : 'text-muted-foreground'}`}>{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(n.created_at || Date.now()).toLocaleString()}</p>
              </div>
              {!n.is_read && <div className="w-2 h-2 rounded-full bg-navy mt-2 flex-shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

// Export role-specific notification pages
export const GuideNotifications: React.FC = () => (
  <NotificationsPage roleLabel="Guide" breadcrumbs={[{ label: 'Guide' }, { label: 'Notifications' }]} />
);

export const PanelNotifications: React.FC = () => (
  <NotificationsPage roleLabel="Panel" breadcrumbs={[{ label: 'Panel' }, { label: 'Notifications' }]} />
);

export const StudentNotificationsPage: React.FC = () => (
  <NotificationsPage roleLabel="Student" breadcrumbs={[{ label: 'Student' }, { label: 'Notifications' }]} />
);
