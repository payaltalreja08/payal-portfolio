const express = require('express');
const fs = require('fs');
const path = require('path');
const data = require('../data');
const { docs } = require('./api');

function createPagesRouter({ config, assistant }) {
  const router = express.Router();
  const pub = path.join(__dirname, '..', '..', 'public');
  const resumeUrl = config.RESUME_URL || '/resume.pdf';
  const hasResume = () => Boolean(config.RESUME_URL) || fs.existsSync(path.join(pub, 'resume.pdf'));
  // Resolves public/images/<name>.(jpg|jpeg|png|webp) so adding a photo needs no code change.
  const findImage = name => { const ext = ['jpg', 'jpeg', 'png', 'webp'].find(e => fs.existsSync(path.join(pub, 'images', `${name}.${e}`))); return ext ? `/images/${name}.${ext}` : null; };
  const jsonAttr = obj => JSON.stringify(obj);

  router.get('/', (req, res) => res.render('home', {
    ...data, title: `${data.profile.name} · ${data.profile.title}`,
    description: `${data.profile.headline} ${data.profile.positioning}.`,
    path: '/', docs, assistantMode: assistant.mode, jsonAttr, hasResume: hasResume(), resumeUrl, externalResume: Boolean(config.RESUME_URL),
    heroGraph: require('../data/hero-graph'), findImage
  }));

  router.get('/projects/:slug', (req, res, next) => {
    const i = data.projects.findIndex(p => p.slug === req.params.slug);
    if (i < 0) return next();
    const project = data.projects[i];
    res.render('project', {
      ...data, project, next: data.projects[(i + 1) % data.projects.length], jsonAttr, findImage, hasResume: hasResume(), resumeUrl, externalResume: Boolean(config.RESUME_URL),
      title: `${project.title} case study · ${data.profile.name}`, description: project.tagline, path: `/projects/${project.slug}`
    });
  });

  router.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${config.SITE_URL}/sitemap.xml\n`));
  router.get('/sitemap.xml', (req, res) => {
    const urls = ['/', ...data.projects.map(p => `/projects/${p.slug}`)];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${config.SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  });
  return router;
}
module.exports = { createPagesRouter };
