# Smart Review System: Neural Smart Review System Specification

## 1. Problem Statement
Educational institutions often struggle with manual, fragmented, and non-transparent processes for tracking student project milestones. Existing solutions lack real-time visibility for mentors, suffer from documentation versioning issues, and provide no automated mechanism to detect semantic similarities between projects, leading to potential duplication of effort and academic dishonesty. There is a critical need for a centralized, multi-role command center that automates milestone tracking, facilitates real-time communication, and integrates AI-driven analytics to ensure project originality and quality.

## 2. Proposed Solution
The Smart Review System (Smart Review System) is a comprehensive MERN-stack platform designed to revolutionize the academic review process. 
- **Multi-Role Dashboards**: Tailored interfaces for Admins, Guides, Panel Evaluators, and Students.
- **Neural Tracking**: Real-time milestone countdowns and automated progress visualization.
- **AI Similarity Engine**: A Python-based microservice that uses semantic transformers to detect project duplication.
- **Real-Time Communication**: WebSocket-powered messaging for instant feedback between mentors and students.
- **Documentation Vault**: A structured 7-stage repository for versioned document management.

## 3. Database Schema (MongoDB)
- **Users**: Core entity for authentication and RBAC.
- **Teams**: Project containers with members, guides, and stage tracking.
- **Reviews**: Evaluation records with marks and mentor feedback.
- **PanelEvaluations**: Structured evaluation metrics for final project assessment.
- **Documents**: File metadata and AI similarity scores.
- **Notifications**: System-wide alerts for real-time updates.

## 4. API Endpoints (Core)
- `POST /api/auth/login`: Authenticate users.
- `GET /api/teams`: Fetch team distributions.
- `POST /api/panels/evaluate`: Submit panel marks.
- `POST /api/similarity`: Internal call to AI microservice.
- `GET /api/notifications`: Retrieve user-specific alerts.
