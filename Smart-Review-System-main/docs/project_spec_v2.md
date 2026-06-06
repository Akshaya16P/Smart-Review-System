# Smart Review System: Production API Specification

## 1. Executive Summary

### 1.1 Problem Statement
Academic institutions face significant challenges in managing senior design and research projects. The current manual or fragmented processes result in:
- **Lack of Coordination**: Poor communication channels between students and their assigned guides.
- **Documentation Fragmentation**: Difficulty in tracking multiple versions and stages of project reports.
- **Originality Risks**: Inability to efficiently check new project proposals against historical data to prevent duplication.
- **Administrative Overhead**: High effort required by HODs and coordinators to monitor progress across hundreds of students.

### 1.2 Proposed Solution
The Smart Review System is a centralized, production-grade platform designed to digitize and automate the project review lifecycle. It integrates:
- **Centralized Tracking**: A single source of truth for all project documentation and stages.
- **Real-Time Engine**: Instant feedback loops through Socket.io-powered messaging and notifications.
- **AI Integration**: A dedicated FastAPI similarity engine to ensure project originality.
- **Role-Based Command**: Secure, hierarchical access for Students, Guides, Admins, and Super Admins.

---

## 2. System Architecture

### 2.1 Technology Stack
- **Backend Core**: Node.js + Express.js (v20+)
- **Database**: MongoDB (v6.0+) with Mongoose ODM
- **AI Similarity Engine**: Python FastAPI + SentenceTransformers
- **Real-Time Layer**: Socket.io (v4.8+)
- **Frontend**: React 18 + TypeScript + Vite
- **Security**: JWT (Access/Refresh), Bcryptjs (12 rounds), Helmet, CORS

### 2.2 System Flow
1. **Student Team** submits a project proposal via the React frontend.
2. **Node.js Backend** stores the proposal and triggers the **FastAPI AI Service**.
3. **AI Service** compares the new proposal against all existing projects using NLP embeddings.
4. **Backend** stores similarity scores and notifies the **Guide** via real-time sockets.
5. **Guide** reviews, comments, and marks the stage as approved/rejected.

---

## 3. Authentication & Security

### 3.1 Role Hierarchy
The system enforces a strict hierarchy where higher roles inherit the permissions of lower roles:
1. **SUPER_ADMIN**: Full system control, batch management, logs access.
2. **ADMIN**: Department-level oversight, team assignments, user management.
3. **GUIDE**: Reviewing assigned teams, submitting marks, real-time feedback.
4. **LEADER**: Team management, document uploads, member coordination.
5. **TEAM_MEMBER**: View dashboard, participate in chat, view reviews.

### 3.2 Security Implementation
- **Passwords**: Never stored in plaintext. Always hashed using `bcryptjs` with 12 salt rounds.
- **API Protection**: All routes (except login/refresh) require a valid JWT Bearer token.
- **Socket Security**: Sockets use a custom JWT middleware for authentication during the handshake.

---

## 4. Primary API Endpoints

### 4.1 Auth & User Management
- `POST /api/auth/login`: Authenticate and receive tokens.
- `POST /api/auth/register`: (Admin only) Create new users with hashed passwords.
- `POST /api/auth/refresh`: Renew expired access tokens.

### 4.2 Project & Team Management
- `GET /api/teams`: Fetch teams based on role isolation rules.
- `POST /api/teams`: Create a team and trigger AI similarity check.
- `GET /api/teams/:id`: Get detailed team status, members, and documents.

### 4.3 Documentation & Reviews
- `POST /api/documents`: Upload project artifacts with stage-tracking.
- `POST /api/reviews`: Submit guide evaluations and marks.
- `GET /api/reviews`: Fetch review history for a specific team.

### 4.4 Real-Time Messaging
- `GET /api/messages`: Retrieve historical chat logs.
- `POST /api/messages`: Send a message (also triggers socket broadcast).

---

## 5. Real-Time Communication Protocol

### 5.1 Socket Rooms
- `team:${teamId}`: Broadcasts for team-specific chat and document updates.
- `user:${userId}`: Target room for personal notifications (new review, mention).

### 5.2 Key Events
- `chat:message`: New message received in the team channel.
- `notification:new`: System-wide alert for the specific user.
- `team:join`: Client request to join a specific team's broadcast room.

---

## 6. AI Similarity Engine (FastAPI)

### 6.1 Purpose
To prevent "Project Recycling" by comparing new abstracts/titles against a historical database.

### 6.2 Implementation
- **Model**: `all-MiniLM-L6-v2` (Sentence Transformers).
- **Endpoint**: `POST /similarity`
- **Logic**: Converts text to 384-dimensional vectors and calculates Cosine Similarity.
- **Threshold**: Projects with >85% similarity are flagged for administrative review.

---

## 7. Testing & Quality Assurance
- **Integration Tests**: Supertest + Jest covering Auth, Teams, and Reviews.
- **Validation**: Strict `express-validator` schemas for all incoming payloads.
- **Data Integrity**: Soft-delete patterns for audit trails and account deactivation instead of hard removal.

---

**Document Status**: Production Verified ✅
**Version**: 1.1.0
**Lead Architect**: ACE Production Auditor
