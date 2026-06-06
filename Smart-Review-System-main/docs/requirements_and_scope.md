# 📋 Project Requirements & Future Scope: Smart Review System

## 1. Functional Requirements (FR)

### 1.1 User Authentication & Security
*   **FR1.1.1**: The system shall support a multi-role authentication system (Super Admin, Admin, Guide, Team Leader, Team Member).
*   **FR1.1.2**: User passwords must be hashed using industry-standard algorithms (Bcrypt with 12 salt rounds).
*   **FR1.1.3**: The system shall use JWT (JSON Web Tokens) for session management, including Access and Refresh token logic.
*   **FR1.1.4**: The system shall provide a "Demo Mode" for testing with pre-configured personas.

### 1.2 Hierarchical Role-Based Access Control (RBAC)
*   **FR1.2.1**: **Super Admin**: Full control over system configuration, user management, and global audit logs.
*   **FR1.2.2**: **Admin**: Manage team creation, student database, and guide assignments.
*   **FR1.2.3**: **Guide/Mentor**: Monitor assigned teams, provide feedback, and submit marks for milestones.
*   **FR1.2.4**: **Team Leader**: Upload project documentation, manage team internal communication, and track deadlines.
*   **FR1.2.5**: **Team Member**: View project status, access shared documents, and receive real-time notifications.

### 1.3 Team & Project Management
*   **FR1.3.1**: The system shall allow automated or manual team formation with unique Team IDs.
*   **FR1.3.2**: Each team shall be associated with a specific project title and a designated Guide.
*   **FR1.3.3**: The system shall track project progress through a 7-stage workflow (Ideation, Planning, Design, Development, Testing, Deployment, Review).

### 1.4 Document Management (Team Vault)
*   **FR1.4.1**: Leaders shall be able to upload documents (PDF, DOCX, PPTX) up to 10MB per file.
*   **FR1.4.2**: The system shall maintain metadata for each document (upload time, uploader role, stage category).
*   **FR1.4.3**: The system shall support "Soft Delete" functionality to maintain an audit trail for all documentation changes.

### 1.5 AI-Driven Semantic Analysis
*   **FR1.5.1**: The system shall integrate an AI microservice to calculate the semantic similarity between project abstracts/documents.
*   **FR1.5.2**: The system shall flag projects with a similarity score above a configurable threshold (e.g., >80%).
*   **FR1.5.3**: The AI service shall use high-dimensional vector embeddings (Sentence-BERT) for accurate paraphrasing detection.

### 1.6 Real-Time Communication & Notifications
*   **FR1.6.1**: The system shall support real-time team messaging using WebSockets (Socket.io).
*   **FR1.6.2**: All messages must be persisted to the database before being broadcast to ensure zero data loss.
*   **FR1.6.3**: Users shall receive instant notifications for new messages, document uploads, and milestone reviews.

---

## 2. Non-Functional Requirements (NFR)

### 2.1 Performance & Scalability
*   **NFR2.1.1**: The system shall respond to API requests within <200ms under normal load.
*   **NFR2.1.2**: The architecture shall be stateless (via JWT) to allow horizontal scaling of backend instances.
*   **NFR2.1.3**: The AI service shall be decoupled from the main backend to prevent heavy NLP computations from blocking the main event loop.

### 2.2 Security & Compliance
*   **NFR2.2.1**: All API communication must be secured via HTTPS and Helmet.js headers.
*   **NFR2.2.2**: Input validation must be enforced on both frontend (TypeScript) and backend (Joi/Mongoose) to prevent NoSQL injection and XSS.
*   **NFR2.2.3**: File uploads must be validated for MIME-type and size to prevent malicious script uploads.

### 2.3 Usability & Aesthetics
*   **NFR2.3.1**: The UI shall follow a "Futuristic Minimalist" design system with support for Dark Mode.
*   **NFR2.3.2**: The dashboard must be responsive and optimized for Desktop, Tablet, and Mobile viewports.

---

## 3. Technical Requirements (Software/Hardware)

### 3.1 Software Stack
*   **Frontend**: React.js 18, TypeScript, Tailwind CSS, Zustand (State Management).
*   **Backend**: Node.js, Express.js, Socket.io.
*   **Database**: MongoDB (NoSQL) with Mongoose ODM.
*   **AI Service**: Python 3.9+, FastAPI, PyTorch, Sentence-Transformers.
*   **Infrastructure**: Docker (optional), GitHub Actions (CI/CD), Azure/AWS for cloud hosting.

### 3.2 Hardware (Minimum Specs)
*   **Server**: 2 vCPUs, 4GB RAM (to accommodate AI model in memory).
*   **Client**: Modern browser (Chrome 90+, Firefox 88+).

---

## 4. Future Scope (Roadmap)

### 4.1 Advanced AI Features
*   **Automated Project Scoring**: Implement ML models to suggest marks based on document content matching against a rubric.
*   **Trend Prediction**: Use historical data to predict which teams might miss milestones based on their activity patterns.
*   **Summarization Engine**: Generate AI-powered executive summaries of long project reports for quick review by Admins.

### 4.2 Architectural Enhancements
*   **Micro-Frontend Migration**: Decoupling the Admin and Student dashboards into separate micro-apps for better maintainability.
*   **Blockchain Integration**: Storing project milestone completion hashes on a blockchain (e.g., Polygon) to issue tamper-proof digital certificates.

### 4.3 Integration & Ecosystem
*   **LMS Sync**: Direct integration with Learning Management Systems like Moodle or Canvas via LTI (Learning Tools Interoperability).
*   **Virtual Review Rooms**: Integrated video conferencing (WebRTC) for live project demonstrations within the platform.
*   **Mobile App**: Dedicated Android/iOS application for push notifications and mobile document viewing.

### 4.4 Global Search & Analytics
*   **Knowledge Graph**: Building a graph of project topics and technologies to help students find relevant historical projects for reference.
*   **Admin Command Center**: Advanced data visualization using D3.js for cross-departmental project analytics.
