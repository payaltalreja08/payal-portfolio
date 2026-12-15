const { z } = require('zod');
const crypto = require('crypto');

// Strip HTML tags and control characters. The message is stored and emailed as plain text, never rendered as HTML.
const clean = (s, { multiline = false } = {}) => {
  let out = String(s).replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  out = multiline ? out.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : out.replace(/\s+/g, ' ');
  return out.trim();
};

const contactSchema = z.object({
  name: z.string().transform(s => clean(s)).pipe(z.string().min(2, 'Please enter your name').max(80, 'Name is too long')),
  email: z.string().transform(s => s.trim()).pipe(z.string().email('Please enter a valid email address').max(120)),
  message: z.string().transform(s => clean(s, { multiline: true })).pipe(z.string().min(10, 'Please write at least 10 characters').max(2000, 'Message is too long (2000 characters max)')),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional().default('')
});

function createContactService({ config, store, logger, transportFactory }) {
  const smtpReady = Boolean(config.SMTP_HOST && config.CONTACT_TO);
  let transport = null;
  if (smtpReady) transport = transportFactory ? transportFactory() : require('nodemailer').createTransport({
    host: config.SMTP_HOST, port: config.SMTP_PORT, secure: config.SMTP_PORT === 465,
    auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASS } : undefined
  });

  return {
    emailEnabled: smtpReady,
    async submit({ name, email, message }) {
      const record = { id: crypto.randomUUID(), at: new Date().toISOString(), name, email, message };
      await store.messages.add(record);
      let emailed = false;
      if (transport) {
        try {
          await transport.sendMail({
            from: config.CONTACT_FROM || config.CONTACT_TO,
            to: config.CONTACT_TO,
            replyTo: email,
            subject: `Portfolio message from ${name}`.slice(0, 120),
            text: `From: ${name} <${email}>\n\n${message}`
          });
          emailed = true;
        } catch (err) { logger.error({ err, id: record.id }, 'contact email failed; message kept in store'); }
      }
      logger.info({ id: record.id, emailed }, 'contact message received');
      return { id: record.id, emailed };
    }
  };
}

module.exports = { contactSchema, createContactService, clean };
