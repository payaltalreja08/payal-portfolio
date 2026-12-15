// Builds a retrieval corpus from the same data that renders the site, so the assistant cannot
// know anything the portfolio does not state. Retrieval is BM25 over small, titled chunks.
const STOP = new Set('a an and are as at be by can did do does for from has have how i in is it of on or she her that the their they this to was what which who with you your about tell me payal talreja during worked work done solved built make made use used'.split(' '));
const SYN = {
  backend: ['express', 'node', 'spring', 'fastapi', 'api', 'rest'],
  frontend: ['react', 'vue', 'pinia'],
  realtime: ['socket', 'messaging', 'presence', 'typing'],
  'real-time': ['socket', 'messaging', 'presence'],
  websocket: ['socket'], websockets: ['socket'],
  database: ['mongodb', 'postgresql', 'atlas', 'vector'],
  ai: ['rag', 'gemini', 'langchain', 'llm', 'machine'], genai: ['rag', 'gemini', 'langchain'],
  challenge: ['challenge'], challenges: ['challenge'],
  architecture: ['layer', 'architecture', 'fastapi', 'express'],
  internship: ['intern', 'experience'], interned: ['intern', 'experience'], experience: ['experience'],
  security: ['jwt', 'rbac', 'oauth', 'cookie'], auth: ['jwt', 'oauth', 'rbac'],
  data: ['airflow', 'spark', 'etl']
};

const stem = w => (w.length > 4 ? w.replace(/(ing|ed|es|s|e)$/, '') : w);
const tokenize = text => (String(text).toLowerCase().match(/[a-z0-9+#.\-]+/g) || [])
  .map(w => w.replace(/^[.\-]+|[.\-]+$/g, '')).filter(w => w && !STOP.has(w)).map(stem);

function buildKnowledge({ profile, experience, projects, hackathons, skills }) {
  const chunks = [];
  const add = (id, title, text, label, url) => chunks.push({ id, title, text, source: { label, url } });

  add('profile', 'About Payal', `${profile.name} is a ${profile.title} based in ${profile.location}. ${profile.intro} Education: ${profile.education.degree}, ${profile.education.school}, CGPA ${profile.education.cgpa}, ${profile.education.graduation}.`, 'About', '/#about');
  add('achievements', 'Achievements', profile.achievements.join(' '), 'About', '/#about');

  for (const e of experience) {
    const parts = [`${e.role} at ${e.company}, ${e.period}.`];
    if (e.problem) parts.push(`Goal: ${e.problem}`);
    parts.push(...e.contributions);
    if (e.challenges) parts.push(`Challenges: ${e.challenges.join(' ')}`);
    if (e.outcomes) parts.push(`Outcomes: ${e.outcomes.join(' ')}`);
    if (e.tech && e.tech.length) parts.push(`Technologies: ${e.tech.join(', ')}.`);
    add(`exp-${e.id}`, `${e.company} experience`, parts.join(' '), `${e.company} experience`, '/#experience');
  }

  for (const h of hackathons) {
    add(`hack-${h.id}`, `${h.event} hackathon`,
      `${h.event}: ${h.title}. ${h.summary} Built: ${h.built.join('; ')}.${h.planned.length ? ` Planned, not yet built: ${h.planned.join('; ')}.` : ''}${h.result ? ` Result: ${h.result}` : ''}`,
      h.event, '/#hackathons');
  }

  for (const p of projects) {
    const url = `/projects/${p.slug}`;
    const status = f => (f.s === 'implemented' ? '' : ` (${f.s})`);
    add(`${p.slug}-overview`, `${p.title} overview`,
      `${p.title} (${p.kind}): ${p.tagline} ${p.overview} ${p.problem || ''} ${p.solution || ''} Stack: ${Object.values(p.stack).flat().join(', ')}.`, `${p.title} case study`, url);
    add(`${p.slug}-features`, `${p.title} features`, p.features.map(f => f.t + status(f)).join('. ') + '.', `${p.title} case study`, url);
    if (p.workflows) add(`${p.slug}-workflow`, `${p.title} workflow`, p.workflows.map(w => `${w.title}: ${w.steps.map(s => `${s.t} - ${s.d}`).join(' ')}`).join(' '), `${p.title} case study`, url);
    const tech = [];
    if (p.backend) tech.push(`Backend: ${p.backend.join(' ')}`);
    if (p.frontend) tech.push(`Frontend: ${p.frontend.join(' ')}`);
    if (p.database) tech.push(`Database: ${p.database.join(' ')}`);
    if (p.api) tech.push(`API endpoints: ${p.api.map(a => `${a.m} ${a.p} (${a.d})`).join('; ')}`);
    if (p.graph) tech.push(`Architecture components: ${p.graph.nodes.map(n => `${n.label} - ${n.desc}`).join(' ')}`);
    if (tech.length) add(`${p.slug}-architecture`, `${p.title} architecture`, tech.join(' '), `${p.title} case study`, url);
    const q = [];
    if (p.challenges) q.push(`Challenges: ${p.challenges.map(c => `${c.c} -> ${c.r}`).join(' ')}`);
    if (p.decisions) q.push(`Decisions: ${p.decisions.map(d => `${d.d}: ${d.e}`).join(' ')}`);
    if (p.security) q.push(`Security: ${p.security.join(' ')}`);
    if (p.performance) q.push(`Performance: ${p.performance.join(' ')}`);
    if (p.testing) q.push(`Testing: ${p.testing.join(' ')}`);
    if (p.metrics) q.push(`Metrics: ${p.metrics.map(m => `${m.v} ${m.l}`).join(', ')}`);
    if (q.length) add(`${p.slug}-engineering`, `${p.title} engineering details`, q.join(' '), `${p.title} case study`, url);
  }

  for (const g of skills) {
    add(`skills-${g.category.toLowerCase().replace(/\W+/g, '-')}`, `Skills: ${g.category}`,
      g.items.map(i => `${i.name} (${i.level === 'practical' ? `used in ${i.usedIn.map(u => u.label).join(', ') || i.evidence}` : `listed, not shown in a project here${i.evidence ? `: ${i.evidence}` : ''}`})`).join('; ') + '.',
      'Skills map', '/#skills');
  }
  add('contact', 'Contact', `Email ${profile.email}. LinkedIn: ${profile.linkedin}. GitHub: ${profile.github}.`, 'Contact', '/#contact');
  return chunks;
}

function createRetriever(chunks) {
  const docs = chunks.map(c => ({ c, tokens: tokenize(`${c.title} ${c.title} ${c.title} ${c.text}`), title: new Set(tokenize(c.title)) }));
  const avg = docs.reduce((n, d) => n + d.tokens.length, 0) / docs.length;
  const df = new Map();
  for (const d of docs) for (const t of new Set(d.tokens)) df.set(t, (df.get(t) || 0) + 1);
  const N = docs.length, k1 = 1.4, b = 0.75;

  return {
    size: N,
    search(query, limit = 5) {
      const base = tokenize(query);
      const qTokens = new Set(base);
      for (const w of String(query).toLowerCase().match(/[a-z\-]+/g) || []) for (const s of SYN[w] || []) qTokens.add(stem(s));
      const scored = docs.map(d => {
        const tf = new Map();
        for (const t of d.tokens) tf.set(t, (tf.get(t) || 0) + 1);
        let score = 0;
        for (const t of qTokens) {
          const f = tf.get(t); if (!f) continue;
          const idf = Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
          score += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.tokens.length / avg));
          if (d.title.has(t)) score += 1.5; // a term in the title is a strong topical signal
        }
        return { chunk: d.c, score };
      }).filter(x => x.score > 0).sort((a, b2) => b2.score - a.score);
      return scored.slice(0, limit);
    }
  };
}

module.exports = { buildKnowledge, createRetriever, tokenize };
