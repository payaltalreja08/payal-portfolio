// The hero visual: how the layers of a system connect, drawn from the stack Payal actually works with.
module.exports = {
  nodes: [
    { id: 'ui', label: 'Frontend', sub: 'React · Vue', type: 'client', x: 85, y: 195, desc: 'Interfaces built in React and Vue, with Pinia for state. Seen in Collabrix, Nebula Flow, GitTalk and the Mastercard assistant.', href: '/projects/collabrix' },
    { id: 'api', label: 'APIs', sub: 'Express · Spring · FastAPI', type: 'api', x: 255, y: 195, desc: 'REST APIs secured with JWT and role-based access control in Node/Express, Spring Boot and FastAPI.', href: '/projects/digital-wallet' },
    { id: 'rt', label: 'Real-time', sub: 'Socket.IO', type: 'service', x: 255, y: 320, desc: 'Messaging with typing indicators and presence in Collabrix; group chat in Nebula Flow.', href: '/projects/collabrix' },
    { id: 'svc', label: 'Services', sub: 'business logic', type: 'service', x: 425, y: 105, desc: 'Backend services: wallet transfers and analytics, campaign and offer workflows, repository ingestion.', href: '/projects/digital-wallet' },
    { id: 'ai', label: 'Intelligent', sub: 'RAG · LangChain · Gemini', type: 'ai', x: 425, y: 285, desc: 'GitTalk: language-aware chunking, vector retrieval scoped to a repository, and Gemini answers grounded in code.', href: '/projects/gittalk' },
    { id: 'db', label: 'Databases', sub: 'MongoDB · PostgreSQL', type: 'data', x: 595, y: 105, desc: 'MongoDB (including Atlas Vector Search) and PostgreSQL.', href: '/projects/gittalk' },
    { id: 'etl', label: 'Pipelines', sub: 'Airflow · S3 · Spark', type: 'service', x: 595, y: 285, desc: 'Collabrix extracts YouTube data with Airflow, stores it in S3, processes it with Spark, and loads results into MongoDB.', href: '/projects/collabrix' }
  ],
  edges: [
    { from: 'ui', to: 'api' }, { from: 'ui', to: 'rt' }, { from: 'api', to: 'svc' }, { from: 'api', to: 'ai' },
    { from: 'svc', to: 'db' }, { from: 'ai', to: 'db', label: 'vectors' }, { from: 'etl', to: 'db' }
  ],
  trace: ['ui', 'api', 'ai', 'db', 'ai', 'api', 'ui'],
  traceLabel: 'Trace a request'
};
