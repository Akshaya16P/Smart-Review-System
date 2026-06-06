import bcrypt from 'bcryptjs';

// Pre-hash demo password '123456' to keep startup fast
const DEMO_PASSWORD_HASH = bcrypt.hashSync('123456', 12);

export const DEMO_USERS = [
    { id: '000000000000000000000001', name: 'Demo Super Admin', email: 'superadmin@college.edu', password: DEMO_PASSWORD_HASH, role: 'SUPER_ADMIN', department_id: 1, is_active: true },
    { id: '000000000000000000000002', name: 'Demo Admin', email: 'admin@college.edu', password: DEMO_PASSWORD_HASH, role: 'ADMIN', department_id: 1, is_active: true },
    { id: '000000000000000000000003', name: 'Demo Faculty', email: 'faculty@college.edu', password: DEMO_PASSWORD_HASH, role: 'GUIDE', department_id: 1, is_active: true },
    { id: '000000000000000000000004', name: 'Demo Student', email: 'student@college.edu', password: DEMO_PASSWORD_HASH, role: 'TEAM_MEMBER', department_id: 1, is_active: true },
    { id: '000000000000000000000005', name: 'Demo Leader', email: 'leader@college.edu', password: DEMO_PASSWORD_HASH, role: 'LEADER', department_id: 1, is_active: true },
    { id: '000000000000000000000006', name: 'Demo Member', email: 'member@college.edu', password: DEMO_PASSWORD_HASH, role: 'TEAM_MEMBER', department_id: 1, is_active: true },
    { id: '000000000000000000000007', name: 'Demo Mentor', email: 'mentor@college.edu', password: DEMO_PASSWORD_HASH, role: 'MENTOR', department_id: 1, is_active: true },
    { id: '000000000000000000000008', name: 'Demo Panel', email: 'panel@college.edu', password: DEMO_PASSWORD_HASH, role: 'PANEL', department_id: 1, is_active: true },
];

export function findDemoUserByEmail(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    return DEMO_USERS.find((user) => user.email === normalizedEmail) || null;
}

export function findDemoUserById(id) {
    const normalizedId = String(id || '');
    return DEMO_USERS.find((user) => String(user.id) === normalizedId) || null;
}

export function toSafeDemoUser(user) {
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
}