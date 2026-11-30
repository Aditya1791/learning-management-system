import { User, Course, Assignment, Quiz, AssignmentSubmission, StudentProgress, PeerReview, AppNotification } from '../types';

export const INITIAL_USERS: User[] = [
  {
    _id: 'usr_student_01',
    name: 'Aditya Swain',
    email: 'aditya.swain@example.com',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    title: 'Aspiring Full-Stack Software Engineer',
    bio: 'Learning full-stack web architectures, distributed systems, and modern cloud deployment pipelines.',
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    _id: 'usr_instructor_01',
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@lms.edu',
    role: 'instructor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    title: 'Principal Systems Architect & Lecturer',
    bio: '15+ years in distributed systems, MongoDB scaling, and high-throughput Express.js services.',
    createdAt: '2025-08-10T09:00:00Z',
  },
  {
    _id: 'usr_admin_01',
    name: 'Marcus Vance',
    email: 'admin@lms.edu',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    title: 'Dean of Engineering & LMS Superadmin',
    bio: 'Overseeing curriculum standards, student outcomes, and platform integrity.',
    createdAt: '2025-06-01T08:00:00Z',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    _id: 'crs_mern_101',
    title: 'Full-Stack MERN Architecture & Production Systems',
    slug: 'mern-architecture-production',
    shortDescription: 'Master production MongoDB schemas, Express REST controllers, React 19 state orchestration, and Node runtime scaling.',
    description: 'An industry-grade immersion into the MERN stack. You will build enterprise-scale RESTful APIs, implement secure JWT role-based authorization, model relational structures inside document databases with Mongoose schemas, and construct fluid client interfaces with React 19 and Tailwind CSS.',
    category: 'Full-Stack',
    level: 'Advanced',
    thumbnail: '/src/assets/images/course_fullstack_mern_1794402483384.jpg',
    instructorId: 'usr_instructor_01',
    instructor: {
      _id: 'usr_instructor_01',
      name: 'Dr. Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      title: 'Principal Systems Architect & Lecturer',
    },
    durationHours: 32,
    rating: 4.95,
    reviewsCount: 382,
    enrolledStudentsCount: 1420,
    tags: ['MongoDB', 'Express', 'React 19', 'Node.js', 'JWT', 'REST API'],
    keySubjects: [
      { name: 'MongoDB', summary: 'High-performance NoSQL document database storing flexible, schema-validated BSON records.' },
      { name: 'Express.js', summary: 'Minimalist web server framework managing routing, middleware chains, and REST endpoints.' },
      { name: 'React 19', summary: 'Component-driven frontend UI library handling interactive state, hooks, and dynamic rendering.' },
      { name: 'Node.js', summary: 'Event-driven, asynchronous JavaScript runtime powering scalable server-side execution.' },
      { name: 'JWT Security', summary: 'Stateless JSON Web Tokens providing encrypted, role-based authentication and route authorization.' },
      { name: 'REST APIs', summary: 'Predictable HTTP API architecture adhering to standard CRUD status codes and structured payloads.' },
    ],
    isPublished: true,
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-03-01T14:00:00Z',
    modules: [
      {
        _id: 'mod_01',
        title: '01. System Architecture & MongoDB Data Modeling',
        description: 'Core Subjects: Document data modeling, Mongoose validation rules, embedding vs referencing patterns, and compound index optimization.',
        subjects: ['MongoDB', 'Mongoose Schemas', 'BSON Indexing', 'Data Validation'],
        order: 1,
        lessons: [
          {
            _id: 'les_01_01',
            title: 'Anatomy of the MERN Stack: Data Flow & Request Lifecycles',
            durationMinutes: 18,
            type: 'video',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            content: `### Understanding the Full MERN Request-Response Cycle

The MERN architecture combines four decoupled technologies into a unified full-stack ecosystem:

1. **Client Tier (React 19)**: Initiates asynchronous fetch or Axios requests via client hooks, handling token storage, optimistic UI updates, and route changes.
2. **Web / Application Tier (Express & Node.js)**: Listens on an HTTP port, routes incoming payloads through a middleware chain (CORS, body parsers, JWT verification, role guards), and invokes the appropriate controller action.
3. **Database Tier (MongoDB)**: Stores persistent state as BSON documents. Mongoose enforces strict schema definitions, hooks (pre/post save), and atomic updates.

#### Key Architectural Principles
- **Stateless Authentication**: Passwords hashed with \`bcrypt\`, identities verified through HMAC SHA-256 JWT tokens passed in the \`Authorization: Bearer <token>\` header.
- **Fail-Safe Validation**: Both client-side UX feedback and strict server-side schema constraints.`,
          },
          {
            _id: 'les_01_02',
            title: 'Mongoose Schemas: Modeling Relational Data in BSON',
            durationMinutes: 24,
            type: 'code',
            content: `### Interactive Mongoose Schema Exercise

Practice defining a robust Mongoose schema with type validators, custom getters, and virtual populate definitions. Complete the schema below and verify its validation rules.`,
            initialCode: `// Mongoose Schema Definition for Student Enrollment
const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student ID reference is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course ID reference is required']
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped'],
    default: 'active'
  },
  gradePercent: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, { timestamps: true });

// Compound index to guarantee uniqueness
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

console.log("Schema compiled successfully with index constraint.");`,
            expectedOutput: `Schema compiled successfully with index constraint.`,
          },
          {
            _id: 'les_01_03',
            title: 'Aggregation Pipelines & Document Indexing Strategy',
            durationMinutes: 20,
            type: 'reading',
            content: `### MongoDB Aggregation Pipelines

Aggregation allows complex data analysis, filtering, and grouping on the database tier before transmitting data over the wire.

\`\`\`javascript
// Pipeline for calculating average course completion rates
const stats = await Enrollment.aggregate([
  { $match: { status: 'completed' } },
  { $group: {
      _id: '$course',
      avgGrade: { $avg: '$gradePercent' },
      totalGraduates: { $sum: 1 }
    }
  },
  { $lookup: {
      from: 'courses',
      localField: '_id',
      foreignField: '_id',
      as: 'courseDetails'
    }
  },
  { $unwind: '$courseDetails' },
  { $sort: { avgGrade: -1 } }
]);
\`\`\`

#### Index Optimization Guidelines
- Single-field indexes for primary search keys (\`email\`, \`slug\`).
- Compound indexes for joined query filters (\`courseId\` + \`dueDate\`).
- Avoid over-indexing high-write collections to maintain low write latency.`,
          },
        ],
      },
      {
        _id: 'mod_02',
        title: '02. Express Middleware, REST Controllers & JWT Security',
        description: 'Core Subjects: Express request pipelines, stateless JWT Bearer token authentication, role-based authorization guards, and centralized async error handling.',
        subjects: ['Express.js', 'REST Controllers', 'JWT Auth', 'RBAC Middleware', 'Error Handling'],
        order: 2,
        lessons: [
          {
            _id: 'les_02_01',
            title: 'Building Role-Based Access Control (RBAC) Middleware',
            durationMinutes: 22,
            type: 'code',
            content: `### Implementing RBAC in Express

In this lesson, you will build an Express middleware function that inspects the decoded JWT token payload and permits or forbids the request based on the user's role.`,
            initialCode: `// Express RBAC Middleware Pattern
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    // Simulated token payload populated by auth middleware
    const userRole = req.user?.role || 'guest';
    
    if (!allowedRoles.includes(userRole)) {
      return {
        status: 403,
        error: \`Access Denied: Required role \${allowedRoles.join(' or ')}, got '\${userRole}'\`
      };
    }
    return { status: 200, message: "Authorized successfully" };
  };
}

// Test RBAC guard for instructor route
const guard = authorizeRoles('instructor', 'admin');
const testUser = { user: { role: 'instructor', name: 'Dr. Sarah Chen' } };
const result = guard(testUser);
console.log(result);`,
            expectedOutput: `{ status: 200, message: 'Authorized successfully' }`,
          },
          {
            _id: 'les_02_02',
            title: 'REST Controller Architecture & Asynchronous Error Handling',
            durationMinutes: 25,
            type: 'reading',
            content: `### Robust Express Controller Pattern

Never wrap every controller function in repetitive \`try/catch\` blocks. Instead, use an async handler wrapper or Express 5's native async rejection handling.

\`\`\`typescript
export const getCourseById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const course = await Course.findById(id).populate('instructor', 'name email avatar');
  
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' });
  }

  res.status(200).json({ success: true, data: course });
};
\`\`\`

#### Status Code Conventions
- \`200 OK\`: Standard successful query response.
- \`201 Created\`: Resource successfully created (new course or submission).
- \`400 Bad Request\`: Validation failed (missing required field).
- \`401 Unauthorized\`: Missing or invalid JWT Bearer token.
- \`403 Forbidden\`: Token valid, but insufficient role permissions.
- \`404 Not Found\`: Resource does not exist.`,
          },
        ],
      },
      {
        _id: 'mod_03',
        title: '03. React 19 Component Architecture & Client State',
        description: 'Core Subjects: Modern React 19 functional components, custom hooks, optimistic UI mutations, and decoupled client-server data flow.',
        subjects: ['React 19', 'Custom Hooks', 'State Management', 'Client Data Fetching'],
        order: 3,
        lessons: [
          {
            _id: 'les_03_01',
            title: 'Modern React 19 State Flow & Decoupled Architecture',
            durationMinutes: 20,
            type: 'reading',
            content: `### React 19 in the MERN Architecture

React 19 delivers streamlined client state management and clean asynchronous operations:

1. **Declarative Component Hierarchy**: Pure functional components separated into presentational and container layers.
2. **Stateless UI with Controlled Inputs**: Real-time form synchronization with client validation before payload dispatch.
3. **Decoupled API Service Layer**: Centralized API abstraction methods that communicate with Express endpoints via Axios or Fetch, handling JWT Bearer tokens automatically in request headers.

#### Core Subject Takeaways
- Maintain clean one-way data flow from parent containers down to child components.
- Keep network requests isolated in dedicated service modules rather than inline component code.`,
          },
        ],
      },
      {
        _id: 'mod_04',
        title: '04. Full-Stack Integration, CORS & Production Deployment',
        description: 'Core Subjects: Cross-Origin Resource Sharing (CORS), production environment variable orchestration, and cloud container deployment.',
        subjects: ['Full-Stack Integration', 'CORS Security', 'Node Scaling', 'Cloud Deployment'],
        order: 4,
        lessons: [
          {
            _id: 'les_04_01',
            title: 'Connecting React to Express: CORS & Environment Secrets',
            durationMinutes: 18,
            type: 'reading',
            content: `### End-to-End MERN Integration

Bridging the React frontend with the Express backend requires strict security configurations:

- **CORS Whitelisting**: Configure Express \`cors()\` middleware with explicit origin checking rather than wildcard \`*\` in production.
- **Environment Isolation**: Inject \`VITE_API_URL\` on the client and keep database connection strings (\`MONGODB_URI\`) strictly server-side.
- **Single-Process Containerization**: Serve static React distribution bundles directly through Express \`express.static()\` for unified full-stack hosting.`,
          },
        ],
      },
    ],
  },
  {
    _id: 'crs_ai_201',
    title: 'Generative AI Engineering & Multi-Agent Orchestration',
    slug: 'generative-ai-engineering-agents',
    shortDescription: 'Build autonomous agents, Retrieval-Augmented Generation (RAG) pipelines, and multimodal Gemini workflows.',
    description: 'Learn modern Generative AI software engineering. Build production pipelines with the Google Gen AI SDK, implement semantic vector retrieval, tool-calling agents, and real-time streaming interfaces.',
    category: 'AI & Data',
    level: 'Intermediate',
    thumbnail: '/src/assets/images/course_ai_agents_1794402484207.jpg',
    instructorId: 'usr_instructor_01',
    instructor: {
      _id: 'usr_instructor_01',
      name: 'Dr. Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      title: 'Principal Systems Architect & Lecturer',
    },
    durationHours: 28,
    rating: 4.92,
    reviewsCount: 219,
    enrolledStudentsCount: 940,
    tags: ['Gemini API', 'Agents', 'Vector DB', 'RAG', 'Function Calling'],
    keySubjects: [
      { name: 'Gemini 2.5 API', summary: 'Next-generation multimodal model integration for high-speed reasoning and deep analysis.' },
      { name: 'Tool Calling & Agents', summary: 'Equipping language models with custom function tools to perform real-world actions autonomously.' },
      { name: 'Vector Search & RAG', summary: 'Semantic embeddings and vector similarity indexing to ground AI responses in private documents.' },
      { name: 'Structured Outputs', summary: 'Enforcing deterministic, typed JSON response schemas from probabilistic AI models.' },
    ],
    isPublished: true,
    createdAt: '2026-01-20T09:00:00Z',
    updatedAt: '2026-03-05T11:00:00Z',
    modules: [
      {
        _id: 'mod_ai_01',
        title: '01. Foundational LLM Architecture & Tool Calling',
        description: 'Core Subjects: Model parameters, function calling tool declarations, typed JSON schema validation, and multi-turn chat loops.',
        subjects: ['Gemini API', 'Tool Calling', 'JSON Schemas', 'RAG Pipelines'],
        order: 1,
        lessons: [
          {
            _id: 'les_ai_01_01',
            title: 'Structured Outputs & Tool Declaration Patterns',
            durationMinutes: 19,
            type: 'reading',
            content: `### Structured JSON Outputs in GenAI Applications

Modern applications require deterministic schemas from probabilistic language models. By declaring strict schemas with tools, models return validated typed responses.`,
          },
        ],
      },
    ],
  },
  {
    _id: 'crs_cloud_301',
    title: 'Cloud-Native DevOps, Docker & Kubernetes Microservices',
    slug: 'cloud-native-devops-kubernetes',
    shortDescription: 'Containerize multi-tier MERN workloads, orchestrate Kubernetes pods, and configure zero-downtime CI/CD.',
    description: 'Bridge software engineering and production infrastructure. Take a complete MERN application from local development to production Kubernetes clusters with automated health probes, secrets management, and automated rollbacks.',
    category: 'Cloud & DevOps',
    level: 'Advanced',
    thumbnail: '/src/assets/images/course_cloud_devops_1794402484585.jpg',
    instructorId: 'usr_instructor_01',
    instructor: {
      _id: 'usr_instructor_01',
      name: 'Dr. Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      title: 'Principal Systems Architect & Lecturer',
    },
    durationHours: 26,
    rating: 4.88,
    reviewsCount: 165,
    enrolledStudentsCount: 780,
    tags: ['Kubernetes', 'Docker', 'CI/CD', 'Helm', 'Monitoring'],
    keySubjects: [
      { name: 'Docker Containers', summary: 'Packaging multi-tier web applications into lightweight, reproducible, isolated images.' },
      { name: 'Kubernetes Orchestration', summary: 'Automating container scaling, service discovery, rolling updates, and self-healing pods.' },
      { name: 'CI/CD Automation', summary: 'Continuous integration and delivery pipelines for automated testing and zero-downtime releases.' },
      { name: 'Secrets Management', summary: 'Secure isolation of database credentials and API keys in containerized cloud environments.' },
    ],
    isPublished: true,
    createdAt: '2026-02-01T12:00:00Z',
    updatedAt: '2026-03-02T15:00:00Z',
    modules: [
      {
        _id: 'mod_cloud_01',
        title: '01. Containerizing Node & React for Production',
        description: 'Core Subjects: Multi-stage Docker container builds, non-root security boundaries, layer caching, and health check probes.',
        subjects: ['Docker', 'Multi-Stage Builds', 'Kubernetes Pods', 'CI/CD Pipelines'],
        order: 1,
        lessons: [
          {
            _id: 'les_cloud_01_01',
            title: 'Multi-Stage Dockerfiles: Minimizing Attack Surface',
            durationMinutes: 21,
            type: 'reading',
            content: `### Production Multi-Stage Docker Builds

Multi-stage builds allow compiling frontend assets in an ephemeral builder image, copying only the static artifacts into a lean NGINX container.`,
          },
        ],
      },
    ],
  },
  {
    _id: 'crs_design_401',
    title: 'Design Systems & Enterprise UX Architecture',
    slug: 'design-systems-ux-architecture',
    shortDescription: 'Craft scalable design tokens, WCAG AA accessible components, and high-conversion SaaS user flows.',
    description: 'Learn modern digital product design from atomic tokens to complete enterprise applications. Master spatial math, typography pairing, accessibility, and interactive prototyping.',
    category: 'Design & UX',
    level: 'Beginner',
    thumbnail: '/src/assets/images/course_uiux_design_1794402483922.jpg',
    instructorId: 'usr_instructor_01',
    instructor: {
      _id: 'usr_instructor_01',
      name: 'Dr. Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      title: 'Principal Systems Architect & Lecturer',
    },
    durationHours: 18,
    rating: 4.97,
    reviewsCount: 310,
    enrolledStudentsCount: 1250,
    tags: ['Design Systems', 'Figma', 'Tokens', 'Accessibility', 'Tailwind'],
    keySubjects: [
      { name: 'Design Tokens', summary: 'Universal design variables establishing colors, typographic scales, and spacing math.' },
      { name: 'Atomic Components', summary: 'Constructing robust, modular UI elements from single buttons up to complex enterprise dashboards.' },
      { name: 'WCAG Accessibility', summary: 'Ensuring 4.5:1 text contrast ratios, visible focus outlines, and full keyboard navigation.' },
      { name: 'Interaction Polish', summary: 'Crafting responsive single-line controls, zero-pill metadata discipline, and smooth state transitions.' },
    ],
    isPublished: true,
    createdAt: '2026-01-18T10:00:00Z',
    updatedAt: '2026-02-28T09:00:00Z',
    modules: [
      {
        _id: 'mod_design_01',
        title: '01. Atomic Design & Token Hierarchies',
        description: 'Core Subjects: Design token hierarchies, typographic scale balance, spatial padding math, and accessible dark mode compensation.',
        subjects: ['Design Tokens', 'Spatial Math', 'Typography Systems', 'WCAG Contrast'],
        order: 1,
        lessons: [
          {
            _id: 'les_design_01_01',
            title: 'Spatial Math: Padding Hierarchies & Nested Radii',
            durationMinutes: 16,
            type: 'reading',
            content: `### Spatial Math Rules

1. Container outer padding must always exceed inner padding between children.
2. Nested radius math: \`r_inner = r_outer - padding\`.
3. Button padding rule: horizontal padding is roughly double vertical padding (\`py-2 px-4\`).`,
          },
        ],
      },
    ],
  },
];

export const INITIAL_QUIZZES: Quiz[] = [
  {
    _id: 'qiz_mern_01',
    courseId: 'crs_mern_101',
    moduleId: 'mod_01',
    title: 'Assessment: MongoDB Schema Design & Mongoose Validation',
    description: 'Core Subjects: MongoDB document modeling, Mongoose schema validators, compound index constraints, and atomic update operators in BSON.',
    passingScore: 75,
    timeLimitMinutes: 15,
    questions: [
      {
        _id: 'q_01',
        question: 'Which Mongoose index configuration ensures that a student cannot enroll in the same course more than once?',
        codeSnippet: `// Which index definition is correct?
A: EnrollmentSchema.index({ student: 1 });
B: EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
C: EnrollmentSchema.index({ student: 1, course: -1 });
D: EnrollmentSchema.index({ unique: true });`,
        options: [
          'Option A: Single-field student index',
          'Option B: Compound unique index on student and course fields',
          'Option C: Descending compound index without unique constraint',
          'Option D: Unspecified unique index constraint',
        ],
        correctAnswerIndex: 1,
        explanation: 'A compound index with { unique: true } over both { student: 1, course: 1 } instructs MongoDB to reject any duplicate document matching the same student and course pair with an E11000 duplicate key error.',
      },
      {
        _id: 'q_02',
        question: 'When should you embed child documents inside a parent MongoDB document instead of referencing them via ObjectId?',
        options: [
          'When child documents grow unboundedly to thousands of entries',
          'When child documents are always read together with the parent and rarely queried in isolation',
          'When child documents are frequently updated independently by hundreds of concurrent users',
          'When you need multi-collection atomic transactions across collections',
        ],
        correctAnswerIndex: 1,
        explanation: 'Embedding is ideal for tightly-coupled subdocuments that are bounded in size and always retrieved alongside the parent document (such as course syllabus modules inside a course).',
      },
      {
        _id: 'q_03',
        question: 'Where should JWT Bearer tokens be placed in HTTP requests for authenticated endpoints?',
        codeSnippet: `// Header format:
Authorization: Bearer <token_string>`,
        options: [
          'In the URL query parameters: ?token=<token_string>',
          'In the Authorization header formatted as "Bearer <token_string>"',
          'In the HTTP request body under the "token" JSON key',
          'In the User-Agent header string',
        ],
        correctAnswerIndex: 1,
        explanation: 'According to RFC 6750, Bearer tokens must be transmitted in the standard Authorization header prefixed by "Bearer ", protecting tokens from leaking into server access logs or browser history.',
      },
      {
        _id: 'q_04',
        question: 'What is the purpose of Express error-handling middleware that takes 4 parameters (err, req, res, next)?',
        options: [
          'It replaces the native Node.js event loop',
          'It catches all forwarded exceptions via next(err) and formats a unified JSON error response',
          'It automatically retries database operations 3 times',
          'It validates incoming JSON request schemas before controllers run',
        ],
        correctAnswerIndex: 1,
        explanation: 'Express distinguishes error-handling middleware by its 4-parameter signature (err, req, res, next). Any error passed to next(err) jumps directly to this handler to prevent unhandled rejections.',
      },
    ],
  },
  {
    _id: 'qiz_ai_01',
    courseId: 'crs_ai_201',
    moduleId: 'mod_ai_01',
    title: 'Assessment: LLM Tool Calling & Structured Generation',
    description: 'Core Subjects: LLM tool calling protocols, function declarations, model temperature tuning, and deterministic structured generation.',
    passingScore: 70,
    timeLimitMinutes: 10,
    questions: [
      {
        _id: 'q_ai_01',
        question: 'What is the primary role of the model during a Function Calling (Tool Use) exchange?',
        options: [
          'The model directly executes arbitrary JavaScript in the runtime sandbox',
          'The model determines which tool to invoke and formats the argument JSON payload for the host application to execute',
          'The model makes direct TCP database connections to external servers',
          'The model re-trains its neural weights using the function code',
        ],
        correctAnswerIndex: 1,
        explanation: 'In tool use, the LLM does not execute code directly; it acts as a reasoning engine that selects the tool name and synthesizes valid parameter JSON according to the declared schema.',
      },
      {
        _id: 'q_ai_02',
        question: 'Which temperature value is most appropriate for structured JSON data extraction tasks requiring strict schema conformance?',
        options: [
          'High temperature (1.4 - 2.0) for creative diversity',
          'Moderate temperature (0.7 - 0.9) for balanced conversational tone',
          'Low temperature (0.0 - 0.2) for deterministic, grounded outputs',
          'Negative temperature (-1.0) to invert probability distributions',
        ],
        correctAnswerIndex: 2,
        explanation: 'Low temperatures (0.0 to 0.2) flatten variance in token sampling, maximizing the likelihood of high-confidence tokens that adhere strictly to required schemas.',
      },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    _id: 'asg_mern_01',
    courseId: 'crs_mern_101',
    title: 'Milestone Project: Production-Grade REST API with JWT Auth & RBAC',
    description: 'Core Subjects: Express REST API architecture, MongoDB Mongoose data modeling, JWT Bearer token authentication, and role-based access control (RBAC).',
    instructions: `### Requirements & Deliverables

1. **Authentication Endpoints**:
   - \`POST /api/auth/register\`: Hash password with bcrypt (minimum 10 salt rounds), validate email format.
   - \`POST /api/auth/login\`: Verify credentials, return signed JWT containing \`_id\`, \`email\`, and \`role\`.
   - \`GET /api/auth/me\`: Return current authenticated profile.

2. **Role-Based Protection**:
   - Protect sensitive course creation/update routes using a \`requireRole(['instructor', 'admin'])\` middleware guard.
   - Return clear \`403 Forbidden\` responses for unauthorized roles.

3. **Database Schema & Validations**:
   - Model the \`Course\` and \`Module\` collections with required constraints and virtual getters.
   - Implement compound unique index on course enrollments.

4. **Submission Format**:
   - Provide your public GitHub repository URL and live deployed link.
   - Include a brief technical reflection note outlining your architectural trade-offs.`,
    dueDate: '2026-04-15T23:59:59Z',
    maxPoints: 100,
    rubric: [
      {
        criterion: 'Security & Auth Architecture',
        maxPoints: 30,
        description: 'Proper bcrypt salt hashing, JWT expiration, Authorization Bearer verification, and role guard enforcement.',
      },
      {
        criterion: 'MongoDB Schema & Query Design',
        maxPoints: 25,
        description: 'Clean Mongoose schema definitions, field validation constraints, and unique compound indexes.',
      },
      {
        criterion: 'REST Conventions & Error Handling',
        maxPoints: 25,
        description: 'Standard HTTP status codes (200, 201, 400, 401, 403, 404), central error middleware, and input sanitization.',
      },
      {
        criterion: 'Code Quality & Documentation',
        maxPoints: 20,
        description: 'Modular file structure (routes, controllers, models, middleware), clean TypeScript/ES6+ syntax, and clear README.',
      },
    ],
  },
  {
    _id: 'asg_ai_01',
    courseId: 'crs_ai_201',
    title: 'Capstone: Building an Autonomous RAG Research Assistant',
    description: 'Core Subjects: Gemini multimodal API integration, autonomous agent tool calling, vector embedding search, and structured JSON output validation.',
    instructions: `### Capstone Deliverables
1. Integrate Google Gen AI SDK (\`@google/genai\`).
2. Build a document chunking and vector similarity pipeline.
3. Implement function calling with at least two custom tools (e.g. calculator, database search).
4. Provide unit tests verifying structured schema validation.`,
    dueDate: '2026-04-30T23:59:59Z',
    maxPoints: 100,
    rubric: [
      {
        criterion: 'Agent Reasoning & Tool Routing',
        maxPoints: 40,
        description: 'Proper tool schema declarations and prompt orchestration.',
      },
      {
        criterion: 'Vector Search & Retrieval Quality',
        maxPoints: 35,
        description: 'Relevant chunk retrieval and citation synthesis.',
      },
      {
        criterion: 'Production Resilience',
        maxPoints: 25,
        description: 'Rate limit backoff, graceful fallback, and error handling.',
      },
    ],
  },
];

export const INITIAL_SUBMISSIONS: AssignmentSubmission[] = [
  {
    _id: 'sub_001',
    assignmentId: 'asg_mern_01',
    studentId: 'usr_student_01',
    studentName: 'Aditya Swain',
    githubUrl: 'https://github.com/adityaswain/mern-lms-engine',
    liveDemoUrl: 'https://mern-lms-production.run.app',
    notes: 'Implemented full Express REST architecture with modular controllers, Mongoose compound indexes on { student: 1, course: 1 }, JWT Bearer token authentication, and centralized error handling middleware. All tests passing with 96% coverage.',
    submittedAt: '2026-03-01T16:42:00Z',
    status: 'graded',
    grade: 96,
    feedback: 'Exceptional submission! Your modular separation between route definitions and controllers is exemplary. The compound index ensures strict idempotency on student enrollments.',
    gradedBy: 'Dr. Sarah Chen',
    gradedAt: '2026-03-02T10:15:00Z',
  },
  {
    _id: 'sub_002',
    assignmentId: 'asg_mern_01',
    studentId: 'usr_global_01',
    studentName: 'Elena Rostova',
    githubUrl: 'https://github.com/erostova/mern-production-api',
    liveDemoUrl: 'https://elena-mern-api.run.app',
    notes: 'Designed REST microservice with Mongoose schema hooks for bcrypt password hashing, JWT stateless tokens, and central async error handlers. Would love feedback on query indexing and rubric criteria.',
    submittedAt: '2026-03-03T09:14:00Z',
    status: 'submitted',
  },
  {
    _id: 'sub_003',
    assignmentId: 'asg_mern_01',
    studentId: 'usr_global_04',
    studentName: 'Liam O’Connor',
    githubUrl: 'https://github.com/loconnor/fullstack-mern-lms',
    liveDemoUrl: 'https://loconnor-mern.dev',
    notes: 'Implemented RBAC middleware for Instructor and Admin routes with Bearer token authentication. Included Jest integration test suite.',
    submittedAt: '2026-03-04T14:30:00Z',
    status: 'submitted',
  },
];

export const INITIAL_PEER_REVIEWS: PeerReview[] = [
  {
    _id: 'pr_001',
    assignmentId: 'asg_mern_01',
    submissionId: 'sub_001',
    reviewerId: 'usr_global_01',
    reviewerName: 'Elena Rostova',
    reviewerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    scores: [
      {
        criterion: 'Security & Auth Architecture',
        score: 29,
        maxPoints: 30,
        comment: 'Bcrypt salt rounds (10) and JWT expiration are cleanly handled in authMiddleware.',
      },
      {
        criterion: 'MongoDB Schema & Query Design',
        score: 24,
        maxPoints: 25,
        comment: 'Compound unique index on { student: 1, course: 1 } prevents race-condition duplicates.',
      },
      {
        criterion: 'REST Conventions & Error Handling',
        score: 24,
        maxPoints: 25,
        comment: 'Standard HTTP status codes throughout. Centralized error middleware formats clean JSON.',
      },
      {
        criterion: 'Code Quality & Documentation',
        score: 20,
        maxPoints: 20,
        comment: 'Clear README instructions, TypeScript definitions, and modular controller files.',
      },
    ],
    totalScore: 97,
    overallFeedback: 'Terrific work, Aditya! Your modular Express folder structure is very clean. One small suggestion: consider adding express-rate-limit to /api/auth/login for brute-force defense.',
    submittedAt: '2026-03-03T11:20:00Z',
  },
];

export const INITIAL_PROGRESS: StudentProgress[] = [
  {
    _id: 'prg_001',
    userId: 'usr_student_01',
    courseId: 'crs_mern_101',
    enrolledAt: '2026-01-20T10:00:00Z',
    completedLessonIds: ['les_01_01', 'les_01_02'],
    currentLessonId: 'les_01_03',
    completionPercentage: 40,
    certificateIssued: false,
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    _id: 'notif_001',
    userId: 'usr_student_01',
    type: 'deadline',
    title: 'Upcoming Milestone Deadline',
    message: 'Production-Grade REST API with JWT Auth & RBAC is due in 3 days. Ensure your public GitHub repo is linked.',
    timestamp: '2026-03-05T09:00:00Z',
    isRead: false,
    linkTab: 'assignments',
    targetId: 'asg_mern_01',
    priority: 'urgent',
  },
  {
    _id: 'notif_002',
    userId: 'usr_student_01',
    type: 'peer_review',
    title: 'New Peer Review Feedback Received',
    message: 'Elena Rostova evaluated your MERN REST API submission with 97/100 pts. Check the criteria rubric breakdown.',
    timestamp: '2026-03-04T14:30:00Z',
    isRead: false,
    linkTab: 'assignments',
    targetId: 'asg_mern_01',
    priority: 'normal',
  },
  {
    _id: 'notif_003',
    userId: 'usr_student_01',
    type: 'peer_review',
    title: 'Classmate Submissions in Peer Review Queue',
    message: 'Liam O\'Connor and Elena Rostova submitted project capstones. Review them to earn +50 Learning Points each!',
    timestamp: '2026-03-03T18:15:00Z',
    isRead: false,
    linkTab: 'assignments',
    priority: 'normal',
  },
  {
    _id: 'notif_004',
    userId: 'usr_student_01',
    type: 'course_update',
    title: 'New Curriculum Modules Published',
    message: 'Dr. Sarah Chen added Module 03 (React 19 Component Architecture) and Module 04 (Full-Stack Deployment) to MERN 101.',
    timestamp: '2026-03-02T11:00:00Z',
    isRead: true,
    linkTab: 'courses',
    targetId: 'crs_mern_101',
    priority: 'normal',
  },
  {
    _id: 'notif_005',
    userId: 'usr_student_01',
    type: 'course_update',
    title: 'New Interactive Code Lab Available',
    message: 'Practice Mongoose compound indexing constraints in Module 01\'s interactive browser code sandbox.',
    timestamp: '2026-03-01T08:00:00Z',
    isRead: true,
    linkTab: 'courses',
    targetId: 'crs_mern_101',
    priority: 'normal',
  },
];
