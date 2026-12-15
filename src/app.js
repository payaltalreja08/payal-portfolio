const express = require('express');
const path = require('path');
const pinoHttp = require('pino-http');
const { loadConfig } = require('./config');
const { createLogger } = require('./logger');
const { createStore } = require('./store');
const { securityHeaders } = require('./middleware/security');
const { pageViews } = require('./middleware/analytics');
const { notFound, errorHandler } = require('./middleware/errors');
const { createContactService } = require('./services/contact');
const { buildKnowledge, createRetriever } = require('./services/knowledge');
const { createAssistant } = require('./services/assistant');
const { createApiRouter } = require('./routes/api');
const { createPagesRouter } = require('./routes/pages');
const data = require('./data');

function createApp(overrides = {}, deps = {}) {
  const config = loadConfig(overrides);
  const logger = deps.logger || createLogger(config);
  const store = deps.store || createStore(config.STORAGE_DIR, logger);
  const retriever = createRetriever(buildKnowledge(data));
  const contact = createContactService({ config, store, logger, transportFactory: deps.transportFactory });
  const assistant = createAssistant({ config, retriever, logger, fetchImpl: deps.fetchImpl });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '..', 'views'));

  // Request lifecycle, in order (documented in the "Under the Hood" section):
  app.use(pinoHttp({ logger, autoLogging: { ignore: req => req.url.startsWith('/css') || req.url.startsWith('/js') || req.url.startsWith('/fonts') } }));
  app.use(securityHeaders(config));
  app.get('/resume.pdf', (req, res, next) => {
    const resumePath = path.join(__dirname, '..', 'public', 'resume.pdf');
    res.sendFile(resumePath, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="Payal-Talreja-Resume.pdf"',
        'Cache-Control': 'public, max-age=3600'
      }
    }, err => {
      if (err) next(err);
    });
  });
  app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: config.isProd ? '7d' : 0 }));
  app.use(pageViews(store));
  app.use((req, res, next) => { res.locals.config = { siteUrl: config.SITE_URL }; res.locals.me = data.profile; res.locals.hasResume = false; next(); });
  app.use('/api', createApiRouter({ config, store, contact, assistant, startedAt: Date.now() }));
  app.use(createPagesRouter({ config, assistant }));
  app.use(notFound);
  app.use(errorHandler(logger, config));

  return { app, config, logger, store };
}

module.exports = { createApp };
