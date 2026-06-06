import bcrypt from 'bcryptjs';
const SALT_ROUNDS = 10;
const usersRaw = [
  { id: '1', name: 'Dr. Admin', email: 'admin@aditya.edu', password: '$2a$12$Xm.MshW9RvwybLXAG9YdWOdmNccgo.JuCU2pTQHu83B/s8znYREd2', role: 'admin', departmentId: 1 },
  { id: '2', name: 'Dr. Sharma', email: 'guide1@aditya.edu', password: '$2a$12$IGQXWYy3Ej8X1qTsrmakR.9QpwCcHGv7vBj84CPqumrer0DBw60FK', role: 'guide', departmentId: 1 },
  { id: '7', name: 'Rahul Verma', email: 'student1@aditya.edu', password: '$2a$12$Ke4LlFtUjLgC4RIFbGvbMu1xmAHEDZaBXa12toozCbFCmFDwtdd0a', role: 'student', departmentId: 1 },
];
const users = [];
async function initUsers() {
  for (const u of usersRaw) {
    const hash = await bcrypt.hash(u.password, SALT_ROUNDS);
    users.push({ ...u, password: hash });
  }
}
initUsers();
export const User = {
  findByEmail: (email) => users.find(u => u.email === email),
  findById: (id) => users.find(u => u.id === id),
  comparePassword: (plain, hash) => bcrypt.compare(plain, hash),
  toSafe: (user) => {
    if (!user) return null;
    const { password, ...safe } = user;
    return safe;
  },
};
export const STAGE_NAMES = ['Proposal', 'Literature Review', 'Implementation', 'Testing', 'Final Evaluation'];
const teams = [
  {
    _id: 't1',
    team_id: 1,
    projectTitle: 'AI-Based Attendance System',
    guideId: '2',
    guideName: 'Dr. Sharma',
    stage: 3,
    status: 'In Progress',
    batchId: 'b1',
    members: [{ id: '7', name: 'Rahul Verma', email: 'student1@aditya.edu' }],
    avgMarks: 72
  }
];
export const Team = {
  findAll: () => teams,
  findById: (id) => teams.find(t => t._id === String(id) || t.team_id === Number(id)),
  create: (team) => {
    const nextId = `t${teams.length + 1}`;
    const created = {
      _id: nextId,
      team_id: teams.length + 1,
      status: 'Pending',
      stage: 1,
      avgMarks: 0,
      ...team,
    };
    teams.push(created);
    return created;
  },
};
const students = [
  { _id: 's1', student_id: 1, name: 'Rahul Verma', email: 'student1@aditya.edu', cgpa: 8.5, section: 'A', department: 'CSE', batchId: 'b1' }
];
export const Student = {
  findAll: () => students,
};
const reviews = [
  { _id: 'r1', review_id: 1, teamId: 't1', stage: 1, marks: 70, remarks: 'Good proposal.', reviewer: 'Dr. Sharma', reviewerId: '2', date: '2024-09-15', isPublished: true }
];
export const Review = {
  findAll: () => reviews,
  findByTeamId: (teamId) => reviews.filter(r => r.teamId === String(teamId)),
  findById: (id) => reviews.find(r => r._id === String(id) || r.review_id === Number(id)),
};
const documents = [
  { _id: 'd1', docId: 1, teamId: 't1', name: 'Initial Project Proposal', uploadedBy: 'Rahul Verma', type: 'pdf', stage: 'Proposal', uploadDate: '2024-09-10' }
];
export const Document = {
  findByTeamId: (teamId) => documents.filter(d => d.teamId === String(teamId)),
  findAll: () => documents,
};
const comments = [
  { _id: 'c1', teamId: 't1', senderId: '2', sender: { name: 'Dr. Sharma', role: 'guide' }, message: 'Good work.', timestamp: '2024-09-12T10:30:00' }
];
export const Comment = {
  findByTeamId: (teamId) => comments.filter(c => c.teamId === String(teamId)),
};
const notifications = [
  { _id: 'n1', user: '1', message: 'Welcome', type: 'info', isRead: false, createdAt: '2024-11-28T10:00:00' }
];
export const Notification = {
  findByUserId: (userId) => notifications.filter(n => String(n.user) === String(userId)),
};
const batches = [
  { _id: 'b1', year: 2024, department: 'CSE', isActive: true, createdAt: '2024-08-01', teamCount: 1, studentCount: 1 }
];
export const Batch = {
  findAll: () => batches,
};
const schedule = [
  { _id: 'sc1', team: 't1', stage: 3, date: '2024-12-15T10:00:00', room: 'Seminar Hall A', guide: '2', panelMembers: [] }
];
export const Schedule = {
  findAll: () => schedule.map(s => ({
    ...s,
    team: teams.find(t => t._id === s.team),
    guide: users.find(u => u.id === s.guide)
  })),
};
