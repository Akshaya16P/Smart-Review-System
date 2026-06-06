export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'LEADER' | 'GUIDE' | 'TEAM_MEMBER' | 'PANEL' | 'MENTOR';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  department_id?: string | number;
  rollNo?: string;
}

export interface Student extends User {
  cgpa: number;
  section?: string;
  branch?: string;
  department?: string;
  batch_id?: string | number;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  problem_statement?: string;
  proposed_solution?: string;
  github_link?: string;
  demo_link?: string;
  team_id: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved';
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  _id: string;
  displayId?: string;
  projectTitle?: string;
  project_title: string;
  project_description?: string;
  problem_statement?: string;
  proposed_solution?: string;
  guide_id?: string | User;
  guide_name?: string;
  guide?: string | User;
  members: (User | string)[];
  members_details?: User[];
  batch_id: string | number;
  stage: number;
  current_stage?: number;
  status: 'Pending' | 'In Progress' | 'Needs Revision' | 'Completed' | 'Archived' | 'submitted' | 'under_review';
  avgMarks?: number;
  avg_marks?: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  id?: string;
  team_id: string | Team;
  stage: number;
  marks: number;
  remarks: string;
  reviewer_id?: string | User;
  reviewer?: User;
  is_published: boolean;
  isPublished?: boolean;
  date?: string;
  reviewDate: string;
  created_at: string;
  createdAt?: string;
}

export interface Batch {
  _id: string;
  id?: string;
  year: number;
  department: string;
  is_active: boolean;
}

export interface Notification {
  _id: string;
  id?: string;
  user_id: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  is_read: boolean;
  isRead?: boolean;
  link?: string;
  created_at: string;
  createdAt?: string;
}

export interface Message {
  _id: string;
  team_id: string;
  sender_id: string | User;
  content: string;
  type: 'text' | 'file';
  file_url?: string;
  created_at: string;
}

export interface Document {
  _id: string;
  team_id: string;
  name: string;
  file_path: string;
  type: string;
  stage: number;
  version: number;
  is_latest: boolean;
  uploaded_by: string | User;
  created_at: string;
}

export interface Comment {
  _id: string;
  team_id: string;
  user_id: User;
  message: string;
  created_at: string;
}

export interface Schedule {
  _id: string;
  team_id: string | Team;
  stage: number;
  scheduled_date: string;
  room?: string;
  panel_member_ids?: string[];
  panel_members?: User[];
  is_completed: boolean;
}

export interface AuditLog {
    _id: string;
    action: string;
    userId: string | User;
    entityId: string;
    entityType: string;
    timestamp: string;
    details?: Record<string, unknown>;
}

export type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};
