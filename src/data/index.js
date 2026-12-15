const profile = require('./profile');
const experience = require('./experience');
const projects = require('./projects');
const hackathons = require('./hackathons');
const skillGroups = require('./skills');

// Build skills with computed usage, so the map can never drift from the project data.
function buildSkills() {
  const out = [];
  for (const [category, items] of Object.entries(skillGroups)) {
    out.push({
      category,
      items: items.map(s => {
        const usedIn = [];
        for (const p of projects) if (p.tech && s.tags.some(t => p.tech.includes(t))) usedIn.push({ type: 'project', label: p.title, href: `/projects/${p.slug}` });
        for (const e of experience) if (e.tech && s.tags.some(t => e.tech.includes(t))) usedIn.push({ type: 'experience', label: `${e.company} (${e.role})`, href: '/#experience' });
        const level = usedIn.length || s.practice ? 'practical' : 'conceptual';
        return { name: s.name, level, usedIn, evidence: s.practice || s.note || '' };
      })
    });
  }
  return out;
}

module.exports = { profile, experience, projects, hackathons, skills: buildSkills() };
