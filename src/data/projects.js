// Case-study content. Every field is optional: the page renders only the sections that have data,
// so nothing is padded with invented detail. Add more fields as you document each project.
const gh = (label, url) => ({ label, url });

module.exports = [
  {
    slug: 'gittalk',
    title: 'GitTalk',
    kind: 'Generative AI · RAG',
    status: 'Personal Project',
    tagline: 'Ask questions about a GitHub repository in plain English and get answers that cite the source files.',
    overview:
      'A three-layer retrieval-augmented generation (RAG) application. A React client talks to an Express service that owns authentication and persistence, which calls a FastAPI service that owns retrieval and generation.',
    problem: 'Understanding a codebase usually means searching through files by hand. GitTalk lets you ask a question in natural language and points to the files the answer came from.',
    solution:
      'Index each repository once with language-aware chunking and embeddings, then answer questions by retrieving the five most relevant chunks from that repository only and grounding Gemini\'s response in them.',
    metrics: [
      { v: '84%', l: 'Recall@5 on 25 queries' },
      { v: '100%', l: 'repository-isolation accuracy' },
      { v: '3', l: 'layers: React, Express, FastAPI' }
    ],
    features: [
      { t: 'Repository ingestion pipeline', s: 'implemented' },
      { t: 'Language-aware code chunking (1,000-character chunks, 150-character overlap)', s: 'implemented' },
      { t: 'Batched embeddings (20 per batch, 4 s spacing) to respect API rate limits', s: 'implemented' },
      { t: 'Repository-scoped top-5 retrieval with MongoDB Atlas Vector Search', s: 'implemented' },
      { t: 'Gemini answers grounded in retrieved code, with source-file references', s: 'implemented' },
      { t: 'JWT authentication in HTTP-only cookies', s: 'implemented' },
      { t: 'Persistent, per-user chat history', s: 'implemented' }
    ],
    stack: {
      Frontend: ['React'],
      Backend: ['Express', 'FastAPI', 'Python'],
      Data: ['MongoDB Atlas', 'Atlas Vector Search'],
      AI: ['LangChain', 'Google Gemini']
    },
    tech: ['React', 'Express', 'Node.js', 'FastAPI', 'Python', 'LangChain', 'Google Gemini', 'MongoDB Atlas', 'Vector Search', 'RAG', 'REST APIs', 'JWT', 'JavaScript'],
    graph: {
      nodes: [
        { id: 'client', label: 'React client', sub: 'chat UI', type: 'client', x: 85, y: 195, desc: 'The chat interface. Sends questions and receives answers with source-file references.' },
        { id: 'express', label: 'Express API', sub: 'auth · chat history', type: 'api', x: 255, y: 195, desc: 'Handles authentication (JWT in HTTP-only cookies) and persists per-user chat history, keeping both separate from AI retrieval and generation.' },
        { id: 'fastapi', label: 'FastAPI', sub: 'retrieve · generate', type: 'service', x: 425, y: 195, desc: 'The AI layer. Ingests repositories (chunking, embedding), retrieves the top 5 chunks for a repository and asks Gemini to answer from them.' },
        { id: 'github', label: 'GitHub repo', sub: 'source code', type: 'ext', x: 425, y: 70, desc: 'The repository being indexed.' },
        { id: 'atlas', label: 'MongoDB Atlas', sub: 'vector search · chats', type: 'data', x: 595, y: 110, desc: 'Stores embedded chunks with repository metadata for filtered vector search, and the application data such as chat history.' },
        { id: 'gemini', label: 'Google Gemini', sub: 'generation', type: 'ai', x: 595, y: 290, desc: 'Generates the answer from the retrieved code chunks.' }
      ],
      edges: [
        { from: 'client', to: 'express' }, { from: 'express', to: 'fastapi' },
        { from: 'express', to: 'atlas' }, { from: 'fastapi', to: 'atlas' },
        { from: 'fastapi', to: 'gemini' }, { from: 'github', to: 'fastapi', label: 'ingest' }
      ],
      trace: ['client', 'express', 'fastapi', 'atlas', 'fastapi', 'gemini', 'fastapi', 'express', 'client']
    },
    workflows: [
      {
        title: 'Ingestion',
        steps: [
          { t: 'Submit a repository', d: 'The user adds a GitHub repository from the client.' },
          { t: 'Chunk the code', d: 'Language-aware chunking into 1,000-character chunks with 150 characters of overlap.' },
          { t: 'Embed in batches', d: 'Chunks are embedded 20 at a time with 4 seconds between batches to stay inside API rate limits.' },
          { t: 'Index with metadata', d: 'Embeddings are indexed in MongoDB Atlas Vector Search with repository metadata attached.' }
        ]
      },
      {
        title: 'Question answering',
        steps: [
          { t: 'Ask', d: 'The user asks a question; the cookie-held JWT identifies them.' },
          { t: 'Authenticate and persist', d: 'Express verifies the user and owns the chat history.' },
          { t: 'Retrieve', d: 'FastAPI runs a metadata-filtered vector search and takes the top 5 chunks for that repository.' },
          { t: 'Generate', d: 'Gemini answers using those chunks as grounding.' },
          { t: 'Respond', d: 'The answer returns with source-file references and is saved to the user\'s history.' }
        ]
      }
    ],
    frontend: ['React client for the chat experience, showing answers together with source-file references.'],
    backend: [
      'Express service: authentication and persistence (JWT in HTTP-only cookies, per-user chat history).',
      'FastAPI service: repository ingestion, embedding, retrieval and generation, orchestrated with LangChain.'
    ],
    database: [
      'MongoDB Atlas holds both the embedded code chunks and application data.',
      'Each chunk carries repository metadata, which retrieval filters on to keep repositories isolated.'
    ],
    challenges: [
      { c: 'Embedding API rate limits during ingestion', r: 'Embed in batches of 20 with 4 seconds between batches.' },
      { c: 'Keeping one repository\'s answers from drawing on another\'s code', r: 'Metadata-filtered retrieval, verified at 100% repository-isolation accuracy.' },
      { c: 'Splitting source code sensibly for retrieval', r: 'Language-aware chunking with overlap between chunks.' }
    ],
    decisions: [
      { d: 'Three layers instead of one service', e: 'Authentication and persistence are separated from AI retrieval and generation.' },
      { d: 'JWT in HTTP-only cookies', e: 'The token is not readable from page JavaScript.' },
      { d: 'Repository-scoped top-5 retrieval', e: 'Gemini is grounded in a small, relevant set of chunks from the chosen repository.' }
    ],
    security: ['JWT stored in HTTP-only cookies.', 'Per-user chat histories.', 'Metadata filtering so retrieval stays inside the selected repository.'],
    performance: ['Batched, spaced embedding requests to respect rate limits.', 'Top-5 retrieval keeps the context passed to the model small.'],
    testing: ['Evaluated on 25 queries: 84% Recall@5 and 100% repository-isolation accuracy.'],
    links: { github: [gh('GitHub repository', 'https://github.com/payaltalreja08/GiT-Talk/tree/main/GitTalk-main')], live: '' }
  },

  {
    slug: 'collabrix',
    title: 'Collabrix',
    kind: 'Full-stack · Data engineering',
    status: 'Deployed',
    tagline: 'Influencer discovery, analytics and campaign management for brands and creators.',
    overview:
      'A deployed MERN influencer-marketplace platform with brand–creator workflows, campaign pitching and campaign-scoped offers across 12 creator categories. Containerised Airflow and Spark pipelines keep YouTube analytics fresh.',
    problem: 'Brands need to find creators and see how their channels perform, and creators need a channel to pitch campaigns and talk to brands.',
    solution: 'One platform for discovery, analytics, campaign offers and messaging, with scheduled data pipelines feeding the analytics.',
    metrics: [
      { v: '12', l: 'creator categories' },
      { v: '24 h', l: 'YouTube analytics sync' }
    ],
    features: [
      { t: 'Brand–creator workflows with campaign pitching and campaign-scoped offers', s: 'implemented' },
      { t: 'REST APIs secured with JWT and role-based access control (brand vs influencer)', s: 'implemented' },
      { t: 'Containerised Airflow ETL syncing YouTube analytics every 24 hours', s: 'implemented' },
      { t: 'Spark processing of channel and video metrics (views, likes, comments, subscribers)', s: 'implemented' },
      { t: 'Real-time messaging: typing indicators, online/offline presence, access-controlled threads', s: 'implemented' },
      { t: 'Campaign notifications', s: 'implemented' }
    ],
    stack: {
      Frontend: ['React', 'Tailwind CSS'],
      Backend: ['Node.js', 'Express', 'Socket.IO'],
      Data: ['MongoDB', 'Apache Airflow', 'Apache Spark', 'YouTube Data API'],
      Infra: ['Docker']
    },
    tech: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST APIs', 'JWT', 'RBAC', 'Socket.IO', 'Apache Airflow', 'Apache Spark', 'ETL Pipelines', 'Docker', 'Event-Driven Architecture'],
    graph: {
      nodes: [
        { id: 'client', label: 'React client', sub: 'brands · creators', type: 'client', x: 85, y: 195, desc: 'The web app used by brands and creators.' },
        { id: 'api', label: 'Express REST API', sub: 'JWT · RBAC', type: 'api', x: 255, y: 105, desc: 'REST endpoints for campaigns, pitches and offers. Brand and influencer permissions are separated with role-based access control.' },
        { id: 'socket', label: 'Socket.IO', sub: 'messaging · presence', type: 'service', x: 255, y: 285, desc: 'Real-time messaging with typing indicators, online/offline presence, access-controlled threads and campaign notifications.' },
        { id: 'mongo', label: 'MongoDB', sub: 'application data', type: 'data', x: 425, y: 195, desc: 'The MERN application database.' },
        { id: 'airflow', label: 'Apache Airflow', sub: 'daily ETL · Docker', type: 'service', x: 425, y: 335, desc: 'Containerised workflows that sync YouTube analytics every 24 hours.' },
        { id: 'yt', label: 'YouTube Data API', sub: 'source', type: 'ext', x: 595, y: 335, desc: 'Source of channel and video analytics.' },
        { id: 'spark', label: 'Apache Spark', sub: 'metrics processing', type: 'service', x: 595, y: 200, desc: 'Processes channel and video metrics: views, likes, comments and subscribers.' }
      ],
      edges: [
        { from: 'client', to: 'api' }, { from: 'client', to: 'socket' }, { from: 'api', to: 'mongo' },
        { from: 'airflow', to: 'yt', label: 'extract' }, { from: 'airflow', to: 'spark', label: 'process' }
      ],
      trace: ['airflow', 'yt', 'airflow', 'spark'],
      traceLabel: 'Run the daily pipeline'
    },
    workflows: [
      {
        title: 'Analytics pipeline',
        steps: [
          { t: 'Schedule', d: 'An Airflow workflow, running in Docker, fires every 24 hours.' },
          { t: 'Extract', d: 'Pull channel and video analytics from the YouTube Data API.' },
          { t: 'Transform', d: 'Apache Spark processes channel and video metrics: views, likes, comments, subscribers.' }
        ]
      },
      {
        title: 'Real-time messaging',
        steps: [
          { t: 'Connect', d: 'Clients connect over Socket.IO and show online or offline presence.' },
          { t: 'Join a thread', d: 'Threads are access-controlled, so only permitted participants can join.' },
          { t: 'Chat', d: 'Typing indicators and messages flow in real time; campaign notifications are delivered the same way.' }
        ]
      }
    ],
    frontend: ['React interface for brand and creator workflows, campaign pitching and offers, and real-time messaging.'],
    backend: [
      'Node.js and Express REST APIs secured with JWT and role-based access control.',
      'Socket.IO for real-time messaging, presence and notifications.',
      'Airflow DAGs for scheduled ETL, with Spark for metric processing.'
    ],
    database: ['MongoDB as the application database in the MERN stack.'],
    security: ['JWT authentication.', 'Role-based access control separating brand and influencer permissions across campaign, offer and messaging workflows.', 'Access-controlled message threads.'],
    performance: ['Pipeline work (extraction and metric processing) runs on a 24-hour schedule, away from request handling.'],
    links: { github: [], live: 'https://collabrix-v7l5.onrender.com/' }
  },

  {
    slug: 'nebula-flow',
    title: 'Nebula Flow',
    kind: 'Full-stack · Collaboration',
    status: 'Team Project',
    tagline: 'A GitHub-integrated workspace for repository management, project tracking and team collaboration.',
    overview: 'Pulls repository and collaborator data from GitHub to set up teams automatically, then adds project timelines, contributor analytics and real-time messaging on top.',
    problem: 'College projects and hackathons often lack a centralized platform for planning, progress tracking, communication, and repository collaboration. General project-management tools can be difficult for student teams to adopt and may not bring these workflows together.',
    features: [
      { t: 'GitHub OAuth and GitHub API integration for repository and collaborator data', s: 'implemented' },
      { t: 'Automated team grouping from repository collaborators', s: 'implemented' },
      { t: 'Role-based access control for collaborative workflows', s: 'implemented' },
      { t: 'Real-time group messaging with Socket.IO and automated email notifications', s: 'implemented' },
      { t: 'Interactive Gantt charts and contributor analytics', s: 'implemented' }
    ],
    stack: {
      Frontend: ['React'],
      Backend: ['Node.js', 'Express', 'Socket.IO'],
      Data: ['MongoDB'],
      Integrations: ['GitHub OAuth', 'GitHub API']
    },
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'Socket.IO', 'GitHub OAuth', 'GitHub', 'RBAC', 'REST APIs'],
    graph: {
      nodes: [
        { id: 'client', label: 'React client', sub: 'Gantt · analytics', type: 'client', x: 85, y: 195, desc: 'Interactive Gantt charts, contributor analytics and group chat.' },
        { id: 'api', label: 'Express API', sub: 'OAuth · RBAC', type: 'api', x: 255, y: 195, desc: 'Handles GitHub OAuth, role-based access control and team grouping.' },
        { id: 'github', label: 'GitHub API', sub: 'repos · collaborators', type: 'ext', x: 425, y: 80, desc: 'Source of repository and collaborator data.' },
        { id: 'mongo', label: 'MongoDB', sub: 'application data', type: 'data', x: 425, y: 195, desc: 'The application database.' },
        { id: 'socket', label: 'Socket.IO', sub: 'group messaging', type: 'service', x: 255, y: 320, desc: 'Real-time group messaging.' },
        { id: 'email', label: 'Email', sub: 'notifications', type: 'ext', x: 425, y: 320, desc: 'Automated email notifications.' }
      ],
      edges: [
        { from: 'client', to: 'api' }, { from: 'api', to: 'github' }, { from: 'api', to: 'mongo' },
        { from: 'client', to: 'socket' }, { from: 'api', to: 'email' }
      ],
      trace: ['client', 'api', 'github', 'api', 'mongo', 'api', 'client']
    },
    frontend: ['React interface with interactive Gantt charts and contributor analytics.'],
    backend: ['Node.js and Express with GitHub OAuth and role-based access control.', 'Socket.IO group messaging and automated email notifications.'],
    security: ['GitHub OAuth for sign-in.', 'Role-based access control for collaborative workflows.'],
    links: { github: [gh('GitHub repository', 'https://github.com/MansiJagta/nebula-flow')], live: '' }
  },

  {
    slug: 'digital-banking',
    title: 'Digital Banking Microservices',
    kind: 'Backend · Microservices',
    status: 'Personal Project',
    tagline: 'A distributed digital banking platform for accounts, secure transfers, fraud detection and Razorpay payments.',
    overview: 'A microservices-based digital banking platform that separates account management, transactions, payments, fraud detection, notifications and public routing across independently deployed Spring Boot services.',
    problem: 'Banking workflows span account state, external payments, fraud checks and compensating actions, making a single tightly coupled service difficult to secure and scale.',
    solution: 'Digital Banking coordinates domain services through Spring Cloud Gateway, OpenFeign and Kafka, with Redis-backed OTP and fraud controls plus MySQL persistence for reliable account and transaction state.',
    metrics: [{ v: '6', l: 'Spring services' }, { v: '9+', l: 'Kafka event topics' }, { v: 'Java 17', l: 'Spring Boot 3.2.0' }],
    features: [
      { t: 'Create and manage bank accounts, balances and account status', s: 'implemented' },
      { t: 'Initiate and track transfers between accounts', s: 'implemented' },
      { t: 'Detect suspicious transactions with Redis-based velocity and amount rules', s: 'implemented' },
      { t: 'Verify risky transactions through five-minute OTP step-up authentication', s: 'implemented' },
      { t: 'Refund and cancel failed or unverified transactions', s: 'implemented' },
      { t: 'Create Razorpay payment orders and process webhooks', s: 'implemented' },
      { t: 'Publish account, transaction, fraud, payment and notification events through Kafka', s: 'implemented' },
      { t: 'Route public APIs and apply gateway rate limits', s: 'implemented' }
    ],
    stack: {
      Services: ['Java 17', 'Spring Boot 3.2.0', 'Spring Cloud', 'OpenFeign'],
      Gateway: ['Spring Cloud Gateway', 'Rate limiting'],
      Messaging: ['Apache Kafka'],
      Data: ['MySQL 8.0', 'Redis'],
      Payments: ['Razorpay'],
      Operations: ['Maven', 'Docker', 'Docker Compose']
    },
    tech: ['Java', 'Spring Boot', 'Spring Cloud', 'Apache Kafka', 'MySQL', 'Redis', 'Razorpay', 'Docker', 'Event-Driven Architecture', 'Microservices', 'Saga pattern'],
    graph: {
      nodes: [
        { id: 'client', label: 'API client', sub: 'web · mobile · dev', type: 'client', x: 85, y: 195, desc: 'Public client applications and development tools.' },
        { id: 'gateway', label: 'API Gateway', sub: 'Spring Cloud · 8080', type: 'api', x: 255, y: 195, desc: 'Routes public requests to domain services and applies rate limiting.' },
        { id: 'account', label: 'Account Service', sub: '8081', type: 'service', x: 425, y: 70, desc: 'Creates accounts, checks balances and manages account state.' },
        { id: 'transaction', label: 'Transaction Service', sub: '8082', type: 'service', x: 425, y: 195, desc: 'Transfers funds, verifies OTP and compensates failed transactions.' },
        { id: 'payment', label: 'Payment Service', sub: '8083', type: 'service', x: 425, y: 320, desc: 'Creates Razorpay orders and processes payment webhooks.' },
        { id: 'fraud', label: 'Fraud Detection', sub: '8084', type: 'service', x: 595, y: 195, desc: 'Runs velocity, amount and balance-based fraud checks.' },
        { id: 'kafka', label: 'Kafka', sub: 'event backbone', type: 'ext', x: 595, y: 70, desc: 'Carries transaction, fraud, payment and notification events.' },
        { id: 'redis', label: 'Redis', sub: 'OTP · velocity', type: 'data', x: 595, y: 320, desc: 'Stores short-lived OTP and fraud rule state.' },
        { id: 'mysql', label: 'MySQL', sub: 'account · tx data', type: 'data', x: 765, y: 195, desc: 'Persists domain account and transaction records.' }
      ],
      edges: [
        { from: 'client', to: 'gateway' }, { from: 'gateway', to: 'account' },
        { from: 'gateway', to: 'transaction' }, { from: 'gateway', to: 'payment' },
        { from: 'transaction', to: 'fraud' }, { from: 'transaction', to: 'kafka' },
        { from: 'fraud', to: 'redis' }, { from: 'fraud', to: 'kafka' },
        { from: 'account', to: 'mysql' }, { from: 'transaction', to: 'mysql' },
        { from: 'payment', to: 'kafka' }
      ],
      trace: ['client', 'gateway', 'transaction', 'fraud', 'kafka', 'transaction', 'account', 'mysql']
    },
    workflows: [
      {
        title: 'Money transfer',
        steps: [
          { t: 'Initiate', d: 'The client sends a transfer through the API Gateway.' },
          { t: 'Detect fraud', d: 'Transaction Service publishes transaction.initiated for fraud evaluation.' },
          { t: 'Step up when risky', d: 'A verification-required transaction generates a five-minute Redis-backed OTP.' },
          { t: 'Complete or compensate', d: 'OTP verification completes and credits the transfer; failure refunds or cancels it.' }
        ]
      },
      {
        title: 'Razorpay payment',
        steps: [
          { t: 'Create order', d: 'Payment Service creates a Razorpay order.' },
          { t: 'Receive webhook', d: 'Razorpay callbacks are processed by the payment webhook endpoint.' },
          { t: 'Publish result', d: 'Payment completion or failure is published to Kafka.' },
          { t: 'Notify', d: 'Notification Service consumes the event and records or sends the application notification.' }
        ]
      }
    ],
    api: [
      { m: 'POST', p: '/api/v1/accounts', d: 'Create a bank account', auth: false },
      { m: 'GET', p: '/api/v1/accounts/{accountNumber}/balance', d: 'Get account balance', auth: false },
      { m: 'PUT', p: '/api/v1/accounts/{accountNumber}/block', d: 'Block an account', auth: false },
      { m: 'POST', p: '/api/v1/transactions/transfer', d: 'Initiate a money transfer', auth: false },
      { m: 'POST', p: '/api/v1/transactions/{transactionId}/verify?otp=123456', d: 'Verify transaction OTP', auth: false },
      { m: 'POST', p: '/api/v1/payments/create-order', d: 'Create a Razorpay order', auth: false },
      { m: 'POST', p: '/api/v1/payments/webhook', d: 'Receive Razorpay webhooks', auth: false }
    ],
    backend: ['Six focused Spring Boot services: gateway, account, transaction, payment, fraud detection and notification.', 'OpenFeign enables typed synchronous inter-service calls; Kafka distributes domain events asynchronously.', 'Redis stores short-lived OTP data and supports fraud velocity rules.'],
    database: ['MySQL 8.0 stores account and transaction domain data.', 'Separate service modules keep domain persistence independent and Docker Compose provides local infrastructure.'],
    security: ['Redis-backed OTP step-up verification expires after five minutes.', 'Fraud rules flag high velocity, suspicious amounts and transfers above 90% of balance.', 'Razorpay secrets and database passwords are supplied through environment variables rather than source control.'],
    performance: ['Redis avoids repeated database reads for fraud velocity and OTP state.', 'Kafka decouples fraud, payment and notification processing from direct request flows.', 'Gateway rate limiting protects public routes from excessive traffic.'],
    testing: ['Health endpoints are available for every service and the API Gateway.', 'Docker Compose can start MySQL, Redis, Kafka and ZooKeeper for local integration testing.'],
    future: ['Add centralized observability with metrics, traces and structured logs.', 'Introduce authentication and authorization at the API Gateway.', 'Add end-to-end contract and resilience tests for Kafka and OpenFeign flows.', 'Containerize and deploy the complete platform to a Kubernetes cluster.'],
    links: { github: [gh('GitHub repository', 'https://github.com/payaltalreja08/Digital-Banking')], live: '' }
  },

  {
    slug: 'skillforge',
    title: 'SkillForge',
    kind: 'Full-stack · E-learning',
    status: 'Personal Project',
    tagline: 'An e-learning platform with course management, HLS video, quizzes and instructor analytics.',
    overview: 'An event-driven MERN e-learning platform with secure Stripe checkout, asynchronous course enrollment, adaptive HLS video streaming and instructor analytics.',
    problem: 'Course platforms must handle payments reliably while keeping enrollment and supporting services responsive and consistent.',
    solution: 'SkillForge separates checkout from enrollment using Stripe webhooks, a transactional outbox, Kafka events and idempotent consumer services. Cloudinary provides adaptive HLS video delivery alongside interactive learning and analytics features.',
    features: [
      { t: 'Stripe checkout with secure, signed payment webhooks', s: 'implemented' },
      { t: 'Transactional outbox and idempotent Kafka consumers for reliable enrollment events', s: 'implemented' },
      { t: 'Docker-containerized Kafka consumer workers for enrollment, certificates, analytics and instructor revenue', s: 'implemented' },
      { t: 'JWT and Google OAuth authentication', s: 'implemented' },
      { t: 'Cloudinary transcoding with HLS playback through browser-native or hls.js players', s: 'implemented' },
      { t: 'Instructor dashboards and analytics', s: 'implemented' },
      { t: 'Video quizzes, comments, discussions and a Gemini doubt-solving assistant', s: 'implemented' }
    ],
    stack: {
      Frontend: ['React', 'Vite', 'Tailwind CSS'],
      Backend: ['Node.js', 'Express', 'Kafka', 'Stripe'],
      Data: ['MongoDB'],
      Services: ['Cloudinary (HLS)', 'Google OAuth', 'Google Gemini', 'Docker', 'hls.js']
    },
    tech: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'JWT', 'Google OAuth', 'REST APIs', 'Kafka', 'Stripe', 'Transactional Outbox', 'Cloudinary', 'HLS', 'hls.js', 'Docker', 'Google Gemini', 'Event-Driven Architecture'],
    graph: {
      nodes: [
        { id: 'client', label: 'React + Vite', sub: 'dashboards · player', type: 'client', x: 85, y: 195, desc: 'Instructor dashboards, course creation and purchases, HLS video playback, analytics, quizzes, reviews and discussion.' },
        { id: 'api', label: 'Express API', sub: 'JWT · Stripe', type: 'api', x: 255, y: 195, desc: 'Course management, authenticated checkout, signed Stripe webhooks and application APIs.' },
        { id: 'stripe', label: 'Stripe', sub: 'secure checkout', type: 'ext', x: 255, y: 70, desc: 'Handles checkout and emits signed payment events.' },
        { id: 'kafka', label: 'Kafka', sub: 'payment events', type: 'service', x: 425, y: 195, desc: 'Publishes payment events for asynchronous, idempotent consumers.' },
        { id: 'workers', label: 'Docker workers', sub: 'Kafka consumer groups', type: 'service', x: 595, y: 195, desc: 'Process enrollment, certificates, analytics and instructor revenue independently.' },
        { id: 'mongo', label: 'MongoDB', sub: 'application data', type: 'data', x: 425, y: 320, desc: 'Stores courses, purchases, learning progress and supporting application data.' },
        { id: 'cloud', label: 'Cloudinary', sub: 'HLS transcoding', type: 'ext', x: 595, y: 70, desc: 'Transcodes course videos for adaptive HLS playback in browsers.' }
      ],
      edges: [
        { from: 'client', to: 'api' }, { from: 'api', to: 'stripe' }, { from: 'stripe', to: 'api', label: 'webhook' },
        { from: 'api', to: 'kafka', label: 'payment event' }, { from: 'kafka', to: 'workers' },
        { from: 'api', to: 'mongo' }, { from: 'client', to: 'cloud' }, { from: 'workers', to: 'mongo' }
      ],
      trace: ['client', 'api', 'stripe', 'api', 'kafka', 'workers', 'mongo'],
      traceLabel: 'Trace a purchase'
    },
    workflows: [
      {
        title: 'Secure purchase',
        steps: [
          { t: 'Checkout', d: 'The client creates a Stripe checkout session through the Express API.' },
          { t: 'Verify webhook', d: 'Stripe sends a signed webhook; the API verifies it before publishing payment state.' },
          { t: 'Publish reliably', d: 'The transactional outbox stores payment state and publishes an event to Kafka.' },
          { t: 'Enroll once', d: 'Idempotent Kafka consumers process the event once and update enrollment and supporting services.' }
        ]
      },
      {
        title: 'Adaptive video playback',
        steps: [
          { t: 'Transcode', d: 'Cloudinary transcodes course uploads for HLS-compatible adaptive playback.' },
          { t: 'Select player', d: 'The React client uses browser-native HLS support or hls.js when required.' },
          { t: 'Track learning', d: 'Quizzes, comments and progress remain connected to the learning experience.' }
        ]
      }
    ],
    backend: [
      'Node.js and Express API with JWT, Google OAuth and signed Stripe webhook validation.',
      'Transactional outbox for reliable payment events and idempotent Kafka consumer processing.',
      'Dockerized Kafka consumer workers for enrollment, certificates, analytics and instructor revenue.',
      'Gemini-powered doubt-solving assistant.'
    ],
    frontend: [
      'React + Vite client with course management, secure checkout, HLS playback, quizzes and video-level comments.',
      'hls.js fallback alongside browser-native HLS playback.',
      'Instructor analytics dashboard for course and revenue insights.'
    ],
    database: ['MongoDB stores courses, purchases, learning progress and supporting application data.'],
    security: ['Signed Stripe webhook verification.', 'JWT and Google OAuth authentication.', 'Idempotent event processing to prevent duplicate purchases.'],
    performance: ['Kafka decouples payment processing from enrollment and supporting background services.', 'HLS adaptive streaming supports efficient video playback across devices.'],
    links: { github: [gh('Backend repository', 'https://github.com/payaltalreja08/SkillForge-Backend'), gh('Frontend repository', 'https://github.com/payaltalreja08/SkillForge-Frontend')], live: '' }
  },

  {
    slug: 'code-flow-x',
    title: 'Code Flow X',
    kind: 'Full-stack · MVP',
    status: 'In Development',
    tagline: 'A workspace where multiple collaborators can work at the same time.',
    overview: 'A MERN-stack collaboration project. A basic prototype and MVP are ready.',
    problem: "Multiple developers working in a shared code environment can lose time to merge conflicts and overwriting each other's work. Code Flow X explores real-time collaboration for small teams, with the MVP limited to two or three users to keep coordination and conflict resolution manageable.",
    features: [{ t: 'Simultaneous multi-user collaboration (prototype / MVP)', s: 'implemented' }],
    stack: { Stack: ['MongoDB', 'Express', 'React', 'Node.js'] },
    tech: ['MongoDB', 'Express', 'React', 'Node.js', 'JavaScript'],
    links: { github: [gh('GitHub repository', 'https://github.com/payaltalreja08/code-flow-x')], live: '' }
  }
];
