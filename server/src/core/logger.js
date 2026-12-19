/**
 * One logger for the whole server. In production each line is JSON, which Render's log search
 * can filter by field; on a developer machine it is plain text. Tests stay quiet.
 */
const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);
const isTest = process.env.NODE_ENV === "test";
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const minimum = LEVELS[process.env.LOG_LEVEL] || (isTest ? LEVELS.error + 1 : LEVELS.info);

function errorFields(error) {
  if (!(error instanceof Error)) return error;
  return { name: error.name, message: error.message, ...(error.code && { code: error.code }), stack: error.stack };
}

function write(level, scope, message, fields = {}) {
  if (LEVELS[level] < minimum) return;
  const details = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, key === "error" ? errorFields(value) : value]));
  const out = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
  if (isProd) {
    out(JSON.stringify({ time: new Date().toISOString(), level, scope, message, ...details }));
    return;
  }
  const { error, ...rest } = details;
  const extra = Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : "";
  out(`[${scope}] ${message}${extra}`);
  if (error?.stack && level === "error") out(error.stack);
}

/** `logger("db").info("connected", { name })` */
const logger = (scope) => ({
  debug: (message, fields) => write("debug", scope, message, fields),
  info: (message, fields) => write("info", scope, message, fields),
  warn: (message, fields) => write("warn", scope, message, fields),
  error: (message, fields) => write("error", scope, message, fields),
});

module.exports = { logger };
