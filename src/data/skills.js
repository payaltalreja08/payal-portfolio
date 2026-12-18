// "Used in projects" is computed: a skill is practical when its `tags` appear in a project/experience
// `tech` list, or when `practice` evidence is given. Everything else is shown as listed on the résumé.
module.exports = {
  'Programming Languages': [
    { name: 'Java', tags: ['Java'] },
    { name: 'Python', tags: ['Python'] },
    { name: 'JavaScript', tags: ['JavaScript'] },
    { name: 'SQL', tags: ['SQL'] },
    { name: 'C++', tags: [], note: 'Listed on the résumé.' }
  ],
  'Frontend Development': [
    { name: 'React', tags: ['React'] },
    { name: 'Vue.js', tags: ['Vue.js'] },
    { name: 'Pinia', tags: ['Pinia'] },
    { name: 'Tailwind CSS', tags: [], note: 'Listed on GitHub profile.' }
  ],
  'Backend Engineering': [
    { name: 'Node.js', tags: ['Node.js'] },
    { name: 'Express', tags: ['Express'] },
    { name: 'Spring Boot', tags: ['Spring Boot'] },
    { name: 'FastAPI', tags: ['FastAPI'] },
    { name: 'REST APIs', tags: ['REST APIs'] },
    { name: 'Socket.IO', tags: ['Socket.IO'] },
    { name: 'JWT auth', tags: ['JWT'] },
    { name: 'RBAC', tags: ['RBAC'] },
    { name: 'OAuth', tags: ['GitHub OAuth', 'Google OAuth'] },
    { name: 'Kafka', tags: ['Kafka'] },
    { name: 'Stripe', tags: ['Stripe'] }
  ],
  Databases: [
    { name: 'MongoDB', tags: ['MongoDB'] },
    { name: 'MongoDB Atlas', tags: ['MongoDB Atlas'] },
    { name: 'PostgreSQL', tags: ['PostgreSQL'] },
    { name: 'MySQL', tags: [], note: 'Listed on the résumé.' }
  ],
  'AI and Data Engineering': [
    { name: 'RAG', tags: ['RAG'] },
    { name: 'Vector search', tags: ['Vector Search'] },
    { name: 'LangChain', tags: ['LangChain'] },
    { name: 'Google Gemini', tags: ['Google Gemini'] },
    { name: 'Machine learning', tags: ['Machine Learning'] },
    { name: 'LangGraph', tags: [], note: 'Currently exploring (GitHub profile).' }
  ],
  'Data Engineering': [
    { name: 'Amazon S3', tags: ['Amazon S3'] },
    { name: 'Apache Airflow', tags: ['Apache Airflow'] },
    { name: 'Apache Spark', tags: ['Apache Spark'] },
    { name: 'ETL pipelines', tags: ['ETL Pipelines'] }
  ],
  'System Design': [
    { name: 'Event-driven architecture', tags: ['Event-Driven Architecture'] },
    { name: 'SOLID', tags: [], note: 'Listed on the résumé.' },
    { name: 'Design patterns', tags: [], note: 'Listed on the résumé.' },
    { name: 'Microservices', tags: [], note: 'Listed on the résumé.' },
    { name: 'Caching', tags: [], note: 'Listed on the résumé.' },
    { name: 'Message queues', tags: [], note: 'Listed on the résumé.' },
    { name: 'Saga pattern', tags: [], note: 'Listed on the résumé.' }
  ],
  'Developer Tools': [
    { name: 'Docker', tags: ['Docker'] },
    { name: 'GitHub', tags: ['GitHub'], practice: 'All projects are hosted on GitHub.' },
    { name: 'Git', tags: [], practice: 'Version control across all projects.' },
    { name: 'Postman', tags: [], note: 'Listed on the résumé.' }
  ],
  'CS Fundamentals': [
    { name: 'Data structures & algorithms', tags: [], practice: '300+ problems on LeetCode, GeeksforGeeks and CodeChef; top 6.9% of LeetCode users in 2024.' },
    { name: 'OOP', tags: [], note: 'B.E. IT coursework.' },
    { name: 'DBMS', tags: [], note: 'B.E. IT coursework.' },
    { name: 'Operating systems', tags: [], note: 'B.E. IT coursework.' },
    { name: 'Computer networks', tags: [], note: 'B.E. IT coursework.' }
  ]
};
