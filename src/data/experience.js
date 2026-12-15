// Fields are only present when supported by the résumé. The UI renders only fields that exist.
module.exports = [
  {
    id: 'sarvatra',
    company: 'Sarvatra Technologies',
    role: 'Trainee, BE Capstone Project',
    period: 'Oct 2026 – Present',
    problem: 'Identify suspicious transaction patterns.',
    contributions: [
      'Contributing to an AI-powered transaction monitoring and detection system.',
      'Working on data processing, risk assessment and detection workflows.'
    ],
    tech: []
  },
  {
    id: 'mastercard',
    company: 'Mastercard',
    role: 'Software Engineering Intern',
    period: 'May 2026 – July 2026',
    location: 'Pune, India',
    problem:
      'Developed a conversational interface for an internal testing platform, enabling natural-language configuration of test scenarios.',
    contributions: [
      'Developed a Vue.js conversational interface that translates natural-language prompts into structured configurations.',
      'Engineered metadata-driven discovery, intent detection, and configuration mapping logic.',
      'Implemented ambiguity resolution, dependency handling, and configuration validation.',
      'Integrated validated configuration updates with existing Pinia state management.',
      'Collaborated with engineering, product, design, and QA teams to validate configuration behavior.'
    ],
    tech: ['Vue.js', 'Pinia', 'JavaScript'],
    challenges: [
      'Ambiguous prompts that could map to more than one configuration option.',
      'Options that depend on each other, and permutations of them that must stay valid.'
    ],
    outcomes: ['Consistent configurations and streamlined testing workflows for the tool.'],
    
  },
  
  {
    id: 'lsoys',
    company: 'LSOYS Games & Apps',
    role: 'Software Development Intern',
    period: 'Feb 2026 – May 2026',
    contributions: [
      'Contributed to a machine learning-based loan approval model for data-driven loan eligibility assessment.',
      'Worked on a multi-tenant, AI-powered customer support platform where brands configure APIs and business-specific data for chatbot-based query resolution.'
    ],
    tech: ['Machine Learning']
  }
];
