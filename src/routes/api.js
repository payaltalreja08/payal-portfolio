const express = require('express');
const data = require('../data');
const { AppError } = require('../middleware/errors');
const { validate } = require('../middleware/validate');
const { limiter } = require('../middleware/security');
const { contactSchema } = require('../services/contact');
const { askSchema } = require('../services/assistant');

// The route table is both the documentation (/api/docs, "Under the Hood") and the source of the mounted routes' metadata.
const docs = [
  { method: 'GET', path: '/api/health', summary: 'Liveness and configuration check', tryIt: true },
  { method: 'GET', path: '/api/profile', summary: 'Profile, education and achievements', tryIt: true },
  { method: 'GET', path: '/api/experience', summary: 'Professional experience', tryIt: true },
  { method: 'GET', path: '/api/projects', summary: 'Project summaries', tryIt: true },
  { method: 'GET', path: '/api/projects/:slug', summary: 'Full case study for one project', example: '/api/projects/gittalk', tryIt: true },
  { method: 'GET', path: '/api/skills', summary: 'Skills map with practical vs listed classification', tryIt: true },
  { method: 'GET', path: '/api/stats', summary: 'Aggregate, privacy-friendly page-view counts (30 days)', tryIt: true },
  { method: 'POST', path: '/api/contact', summary: 'Submit the contact form', body: '{ name, email, message }', limit: '5 / hour / IP' },
  { method: 'POST', path: '/api/ask', summary: 'Ask My Portfolio (grounded Q&A)', body: '{ question }', limit: '10 / minute / IP' },
  { method: 'GET', path: '/api/docs', summary: 'This table as JSON', tryIt: true }
];

function createApiRouter({ config, store, contact, assistant, startedAt }) {
  const router = express.Router();
  router.use(limiter({ windowMs: 60_000, limit: config.API_LIMIT_PER_MINUTE }));
  router.use(express.json({ limit: '8kb' }));
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  router.get('/health', (req, res) => res.json({
    status: 'ok',
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    env: config.NODE_ENV,
    assistant: assistant.mode,
    contactEmail: contact.emailEnabled ? 'smtp' : 'stored-only'
  }));

  router.get('/profile', (req, res) => res.json(data.profile));
  router.get('/experience', (req, res) => res.json(data.experience));
  router.get('/projects', (req, res) => res.json(data.projects.map(({ slug, title, kind, status, tagline, tech, links }) => ({ slug, title, kind, status, tagline, tech, links }))));
  router.get('/projects/:slug', (req, res, next) => {
    const p = data.projects.find(x => x.slug === req.params.slug);
    if (!p) return next(new AppError(404, 'project_not_found', `No project with slug "${req.params.slug}"`));
    res.json(p);
  });
  router.get('/skills', (req, res) => res.json(data.skills));
  router.get('/stats', (req, res) => res.json(store.analytics.summary(30)));
  router.get('/docs', (req, res) => res.json(docs));

  router.post('/contact',
    limiter({ windowMs: 3_600_000, limit: config.CONTACT_LIMIT_PER_HOUR, message: 'Too many messages from this address. Please try again later or email directly.' }),
    validate(contactSchema),
    async (req, res, next) => {
      try {
        // Bots that fill the honeypot get a normal-looking success and nothing is stored.
        if (req.body.website) return res.status(201).json({ ok: true });
        const { emailed } = await contact.submit(req.body);
        res.status(201).json({ ok: true, emailed });
      } catch (err) { next(err); }
    });

  router.post('/ask',
    limiter({ windowMs: 60_000, limit: config.ASK_LIMIT_PER_MINUTE, message: 'You are asking quickly. Please wait a moment.' }),
    validate(askSchema),
    async (req, res, next) => {
      try { res.json(await assistant.ask(req.body.question)); } catch (err) { next(err); }
    });

  return router;
}

module.exports = { createApiRouter, docs };
