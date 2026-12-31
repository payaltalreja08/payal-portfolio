const path = require('path');
require('dotenv').config({ quiet: true });
const { z } = require('zod');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.string().default('info'),
  SITE_URL: z.string().url().default('http://localhost:3000'),
  RESUME_URL: z.string().url().refine(value => /^https?:\/\//i.test(value), 'must use http or https').optional(),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  STORAGE_DIR: z.string().default(path.join(__dirname, '..', 'storage')),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  CONTACT_TO: z.string().email().optional(),
  CONTACT_FROM: z.string().optional(),
  CONTACT_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(5),
  ASK_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
  API_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(120)
});

function loadConfig(overrides = {}) {
  // Treat empty strings (e.g. a blank line copied from .env.example) as "not set".
  const env = Object.fromEntries(Object.entries({ ...process.env, ...overrides }).filter(([, v]) => v !== '' && v !== undefined));
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const msg = parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${msg}`);
  }
  const c = parsed.data;
  return { ...c, isProd: c.NODE_ENV === 'production', isTest: c.NODE_ENV === 'test' };
}

module.exports = { loadConfig };
