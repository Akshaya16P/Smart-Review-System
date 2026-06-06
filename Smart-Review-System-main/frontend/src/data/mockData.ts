export const mockTeams = [
  { team_id: 28, project_title: 'Smart Exam Evaluator', guide_id: '2', guide_name: 'Dr. Sharma', stage: 4, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Rahul Verma', 'Priya Singh', 'Amit Patel'], avg_marks: 72 },
  { team_id: 68, project_title: 'AI Voice Admission System', guide_id: '3', guide_name: 'Prof. Reddy', stage: 3, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Kiran Rao', 'Deepa Nair', 'Suresh Kumar'], avg_marks: 68 },
  { team_id: 89, project_title: 'COLON', guide_id: '4', guide_name: 'Dr. Kumar', stage: 2, status: 'Needs Revision', department_id: 1, batch_id: 1, members: ['Arun Joshi', 'Meera Iyer'], avg_marks: 55 },
  { team_id: 97, project_title: 'Task market place', guide_id: '2', guide_name: 'Dr. Sharma', stage: 2, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Ravi Teja', 'Ananya Gupta'], avg_marks: 81 },
  { team_id: 82, project_title: 'PolicyGuard AI', guide_id: '3', guide_name: 'Prof. Reddy', stage: 2, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Neha Sharma', 'Rohan Kapoor'], avg_marks: 88 },
  { team_id: 95, project_title: 'AdmitBridge', guide_id: '4', guide_name: 'Dr. Kumar', stage: 1, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Divya Menon', 'Arjun Das'], avg_marks: 45 },
  { team_id: 105, project_title: 'Smart Review System', guide_id: '2', guide_name: 'Dr. Sharma', stage: 1, status: 'In Progress', department_id: 1, batch_id: 1, members: ['Siddharth Mohan', 'Sneha Das'], avg_marks: 92 },
  { team_id: 110, project_title: 'Drone Delivery Optimizer', guide_id: '3', guide_name: 'Prof. Reddy', stage: 7, status: 'Completed', department_id: 1, batch_id: 1, members: ['Karan Singh', 'Maya Ray'], avg_marks: 95 },
];

export const mockStudents = [
  { student_id: 1, name: 'Rahul Verma', cgpa: 8.5, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 2, name: 'Priya Singh', cgpa: 9.2, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 3, name: 'Amit Patel', cgpa: 7.8, section: 'B', department: 'CSE', batch_id: 1 },
  { student_id: 4, name: 'Sneha Das', cgpa: 6.5, section: 'B', department: 'CSE', batch_id: 1 },
  { student_id: 5, name: 'Kiran Rao', cgpa: 8.9, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 6, name: 'Deepa Nair', cgpa: 7.3, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 7, name: 'Suresh Kumar', cgpa: 6.1, section: 'B', department: 'CSE', batch_id: 1 },
  { student_id: 8, name: 'Arun Joshi', cgpa: 9.0, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 9, name: 'Meera Iyer', cgpa: 7.6, section: 'B', department: 'CSE', batch_id: 1 },
  { student_id: 10, name: 'Vikram Reddy', cgpa: 8.2, section: 'A', department: 'CSE', batch_id: 1 },
  { student_id: 11, name: 'Lakshmi Devi', cgpa: 6.8, section: 'B', department: 'CSE', batch_id: 1 },
  { student_id: 12, name: 'Ravi Teja', cgpa: 9.5, section: 'A', department: 'CSE', batch_id: 1 },
];

export const mockReviews = [
  { review_id: 1, team_id: 1, stage: 1, marks: 70, remarks: 'Good proposal, needs more research depth.', reviewer: 'Dr. Sharma', date: '2024-09-15', is_published: true },
  { review_id: 2, team_id: 1, stage: 2, marks: 74, remarks: 'Literature review is comprehensive.', reviewer: 'Dr. Sharma', date: '2024-10-20', is_published: true },
  { review_id: 3, team_id: 2, stage: 1, marks: 65, remarks: 'Proposal accepted with minor revisions.', reviewer: 'Prof. Reddy', date: '2024-09-18', is_published: true },
  { review_id: 4, team_id: 3, stage: 1, marks: 55, remarks: 'Needs significant improvements in scope definition.', reviewer: 'Dr. Kumar', date: '2024-09-20', is_published: true },
  { review_id: 5, team_id: 4, stage: 1, marks: 78, remarks: 'Excellent proposal with clear objectives.', reviewer: 'Dr. Sharma', date: '2024-09-12', is_published: true },
  { review_id: 6, team_id: 4, stage: 2, marks: 82, remarks: 'Strong literature base.', reviewer: 'Dr. Sharma', date: '2024-10-18', is_published: true },
  { review_id: 7, team_id: 4, stage: 3, marks: 80, remarks: 'Implementation progressing well.', reviewer: 'Dr. Sharma', date: '2024-11-22', is_published: true },
  { review_id: 8, team_id: 5, stage: 1, marks: 85, remarks: 'Outstanding proposal.', reviewer: 'Prof. Reddy', date: '2024-09-10', is_published: true },
  { review_id: 9, team_id: 5, stage: 2, marks: 88, remarks: 'Thorough literature review.', reviewer: 'Prof. Reddy', date: '2024-10-15', is_published: true },
  { review_id: 10, team_id: 5, stage: 3, marks: 90, remarks: 'Excellent implementation.', reviewer: 'Prof. Reddy', date: '2024-11-20', is_published: true },
  { review_id: 11, team_id: 5, stage: 4, marks: 89, remarks: 'Comprehensive testing.', reviewer: 'Prof. Reddy', date: '2024-12-10', is_published: true },
  { review_id: 12, team_id: 5, stage: 5, marks: 91, remarks: 'Exceptional final presentation. Panel recommends distinction.', reviewer: 'Dr. Rao', date: '2025-01-15', is_published: false },
];

export const mockNotifications = [
  { notif_id: 1, user_id: '1', message: 'Team 3 has had no review activity for 16 days', type: 'alert', is_read: false, created_at: '2024-11-28T10:00:00', link: '/admin/monitor-reviews' },
  { notif_id: 2, user_id: '2', message: 'You have been assigned Team 1 - AI-Based Attendance System', type: 'info', is_read: true, created_at: '2024-09-01T09:00:00', link: '/guide/teams/1' },
  { notif_id: 3, user_id: '7', message: 'Stage 2 review marks published: 74/100', type: 'info', is_read: false, created_at: '2024-10-21T14:00:00', link: '/student/feedback' },
  { notif_id: 4, user_id: '2', message: 'Document similarity score 65% detected for Team 2', type: 'warning', is_read: false, created_at: '2024-11-15T11:30:00', link: '/guide/teams/2' },
  { notif_id: 5, user_id: '1', message: 'New batch 2024-25 has been activated', type: 'info', is_read: true, created_at: '2024-08-01T08:00:00', link: '/admin/batches' },
  { notif_id: 6, user_id: '1', message: 'Panel evaluation submitted for Team 5 — pending approval', type: 'warning', is_read: false, created_at: '2025-01-15T16:00:00', link: '/admin/approvals' },
  { notif_id: 7, user_id: '5', message: 'You have been assigned to evaluate Team 4 and Team 5', type: 'info', is_read: false, created_at: '2024-12-01T10:00:00', link: '/panel/dashboard' },
];

export const mockBatches = [
  { batch_id: 1, batch_year: 2024, department_id: 1, is_active: true, created_at: '2024-08-01', team_count: 5, student_count: 12 },
  { batch_id: 2, batch_year: 2023, department_id: 1, is_active: false, created_at: '2023-08-01', team_count: 8, student_count: 30 },
  { batch_id: 3, batch_year: 2022, department_id: 1, is_active: false, created_at: '2022-08-01', team_count: 7, student_count: 28 },
];



export const mockDocuments = [
  { doc_id: 1, team_id: 1, file_path: 'proposal_v1.pdf', version: 1, similarity_score: 12.5, is_latest: false, upload_date: '2024-09-10' },
  { doc_id: 2, team_id: 1, file_path: 'proposal_v2.pdf', version: 2, similarity_score: 8.3, is_latest: true, upload_date: '2024-09-14' },
  { doc_id: 3, team_id: 1, file_path: 'literature_review.pdf', version: 1, similarity_score: 22.1, is_latest: true, upload_date: '2024-10-18' },
  { doc_id: 4, team_id: 2, file_path: 'proposal_v1.pdf', version: 1, similarity_score: 65.2, is_latest: true, upload_date: '2024-09-16' },
  { doc_id: 5, team_id: 4, file_path: 'proposal_v1.pdf', version: 1, similarity_score: 5.0, is_latest: true, upload_date: '2024-09-11' },
  { doc_id: 6, team_id: 4, file_path: 'literature_review.pdf', version: 1, similarity_score: 14.7, is_latest: true, upload_date: '2024-10-16' },
  { doc_id: 7, team_id: 4, file_path: 'implementation_report.pdf', version: 1, similarity_score: 9.8, is_latest: true, upload_date: '2024-11-20' },
];

export const mockComments = [
  { id: 1, team_id: 1, sender_id: '2', sender_name: 'Dr. Sharma', sender_role: 'guide', message: 'Please refine the scope of your proposal before the next review.', timestamp: '2024-09-12T10:30:00' },
  { id: 2, team_id: 1, sender_id: '7', sender_name: 'Rahul Verma', sender_role: 'student', message: 'Sure, we will narrow down the scope and update the document.', timestamp: '2024-09-12T14:00:00' },
  { id: 3, team_id: 1, sender_id: '2', sender_name: 'Dr. Sharma', sender_role: 'guide', message: 'Good. Also include a comparison table in the literature review.', timestamp: '2024-10-05T09:15:00' },
  { id: 4, team_id: 1, sender_id: '7', sender_name: 'Rahul Verma', sender_role: 'student', message: 'We have added the comparison table. Please review when convenient.', timestamp: '2024-10-06T16:45:00' },
  { id: 5, team_id: 4, sender_id: '2', sender_name: 'Dr. Sharma', sender_role: 'guide', message: 'Implementation looks good. Focus on the chatbot NLP module next.', timestamp: '2024-11-23T11:00:00' },
];

export const mockSchedule = [
  { schedule_id: 1, team_id: 1, stage: 3, date: '2024-12-15T10:00:00', room: 'Seminar Hall A', guide_id: '2', notes: 'Implementation review - bring working demo', panel_ids: [] },
  { schedule_id: 2, team_id: 4, stage: 4, date: '2024-12-18T14:00:00', room: 'Lab 301', guide_id: '2', notes: 'Testing phase review', panel_ids: [5] },
  { schedule_id: 3, team_id: 2, stage: 2, date: '2024-12-20T11:00:00', room: 'Conference Room B', guide_id: '3', notes: '', panel_ids: [] },
  { schedule_id: 4, team_id: 1, stage: 3, date: '2025-01-10T10:00:00', room: 'Seminar Hall A', guide_id: '2', notes: 'Follow-up review', panel_ids: [] },
  { schedule_id: 5, team_id: 5, stage: 5, date: '2025-01-15T09:00:00', room: 'Main Auditorium', guide_id: '3', notes: 'Final evaluation with panel', panel_ids: [5, 6] },
];

export const mockPanelMembers = [
  { id: 5, name: 'Dr. Rao', department: 'CSE', assignmentCount: 2 },
  { id: 6, name: 'Prof. Iyer', department: 'CSE', assignmentCount: 1 },
];
