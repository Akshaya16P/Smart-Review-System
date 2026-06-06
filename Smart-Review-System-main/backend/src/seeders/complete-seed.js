import User from '../models/user-model.js';
import Batch from '../models/batch-model.js';
import Team from '../models/team-model.js';
import Document from '../models/document-model.js';
import Review from '../models/review-model.js';
import Project from '../models/project-model.js';

async function createUser({ name, email, role, password }) {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return existing;
    return await User.create({ name, email: email.toLowerCase(), role, password, is_active: true });
}

export default async function seedAllDemoData() {
    try {
        console.log('  🌱 Running Production Seeder...');

        // Create core users
        const superadmin = await createUser({ name: 'System Architect', email: 'superadmin@college.edu', role: 'SUPER_ADMIN', password: '123456' });
        const admin = await createUser({ name: 'Demo Admin', email: 'admin@college.edu', role: 'ADMIN', password: '123456' });
        const guide = await createUser({ name: 'Demo Faculty', email: 'faculty@college.edu', role: 'GUIDE', password: '123456' });
        const leader = await createUser({ name: 'Demo Leader', email: 'leader@college.edu', role: 'LEADER', password: '123456' });
        const member = await createUser({ name: 'Demo Student', email: 'student@college.edu', role: 'TEAM_MEMBER', password: '123456' });
        const mentor = await createUser({ name: 'Demo Mentor', email: 'mentor@college.edu', role: 'MENTOR', password: '123456' });
        const panel = await createUser({ name: 'Demo Panel', email: 'panel@college.edu', role: 'PANEL', password: '123456' });

        // Create a batch
        const batch = await Batch.findOneAndUpdate(
            { year: 2024, department: 'CSE' },
            { $setOnInsert: { year: 2024, department: 'CSE', is_active: true, batch_name: '2024-CSE-PRO' } },
            { upsert: true, new: true }
        );

        // Create teams
        const teamsData = [
            {
                name: 'Neural Dynamics',
                display_id: 'T-2024-101',
                project_title: 'Predictive Health Monitoring using LSTM',
                project_description: 'A deep learning approach to monitor patient vitals and predict critical events using sequential neural networks.',
                guide_id: guide._id,
                members: [leader._id, member._id],
                batch_id: batch._id,
                stage: 3,
                status: 'In Progress',
                avgMarks: 82
            },
            {
                name: 'Eco-Track',
                display_id: 'T-2024-102',
                project_title: 'Smart Waste Management System',
                project_description: 'IoT-enabled waste bins with real-time level monitoring and route optimization for collection trucks.',
                guide_id: guide._id,
                members: [],
                batch_id: batch._id,
                stage: 1,
                status: 'Pending',
                avgMarks: 45
            }
        ];

        const createdTeams = [];
        for (const t of teamsData) {
            const existing = await Team.findOne({ name: t.name });
            if (existing) {
                createdTeams.push(existing);
                continue;
            }
            const team = await Team.create(t);
            createdTeams.push(team);
        }

        // Create Project records
        for (const team of createdTeams) {
            const existingProj = await Project.findOne({ team_id: team._id });
            if (!existingProj) {
                await Project.create({
                    team_id: team._id,
                    title: team.project_title,
                    description: team.project_description,
                    status: team.status === 'Pending' ? 'draft' : 'under_review',
                    abstract: team.project_description,
                    milestones: [
                        { title: 'Literature Survey', status: 'completed', dueDate: new Date() },
                        { title: 'System Design', status: 'completed', dueDate: new Date() },
                        { title: 'Implementation Phase 1', status: 'in-progress', dueDate: new Date() }
                    ]
                });
            }
        }

        // Create documents
        for (const team of createdTeams) {
            const existingDoc = await Document.findOne({ team_id: team._id, name: 'Architecture Design' });
            if (!existingDoc) {
                await Document.create({
                    team_id: team._id,
                    name: 'Architecture Design',
                    type: 'pdf',
                    stage: 'Design',
                    description: 'Technical architecture and system block diagrams.',
                    file_path: `/uploads/documents/demo-arch-${team._id}.pdf`,
                    file_name: `architecture-${team.display_id}.pdf`,
                    mime_type: 'application/pdf',
                    file_size: 2048000,
                    uploaded_by: leader.name,
                    version: 1,
                    is_latest: true
                });
            }
        }

        // Create reviews
        for (const team of createdTeams) {
            const existingReview = await Review.findOne({ team_id: team._id, stage: 2 });
            if (!existingReview) {
                await Review.create({
                    team_id: team._id,
                    stage: 2,
                    marks: team.avgMarks || 75,
                    remarks: team.avgMarks < 50 ? 'Proposal lacks depth. Significant technical revisions required.' : 'Solid progress on the neural model integration. Focus on data preprocessing next.',
                    reviewer_id: guide._id,
                    is_published: true,
                    created_at: new Date(Date.now() - 86400000 * 5)
                });
            }
        }

        // Update batch counts
        const teamCount = await Team.countDocuments({ batch_id: batch._id });
        const studentCount = await User.countDocuments({ role: { $in: ['LEADER', 'TEAM_MEMBER'] } });
        await Batch.findByIdAndUpdate(batch._id, { team_count: teamCount, student_count: studentCount });

        console.log('  ✅ Production seeder completed successfully.');
        console.log(`  • Super Admin: superadmin@college.edu / 123456`);
        console.log(`  • Admin: admin@college.edu / 123456`);
        console.log(`  • Faculty: faculty@college.edu / 123456`);
        console.log(`  • Student: student@college.edu / 123456`);
    } catch (error) {
        console.error('  ❌ Seeder failed:', error.message);
    }
}
