/**
 * Small HTTP hygiene helpers for server.js, kept here so they can be tested.
 */

/** Longest value a log line carries from a request. */
export const LOG_VALUE_MAX = 128;

/**
 * A request-supplied value, safe to put on one log line: coerced to a string,
 * control characters stripped (no forged line breaks or terminal escapes),
 * and capped so a flood of header bytes cannot flood the log.
 *
 * @param {unknown} value
 * @param {number} [max]
 * @returns {string}
 */
export function sanitizeLogValue(value, max = LOG_VALUE_MAX) {
  if (value === undefined || value === null) return '';
  const text = typeof value === 'string' ? value : String(value);
  const printable = text.replace(/[\u0000-\u001f\u007f-\u009f]/g, '');
  return printable.length > max ? `${printable.slice(0, max)}…` : printable;
}

/**
 * Express error middleware: status only, never the message or a stack. The
 * default handler answers a body-parser failure (malformed or oversized JSON)
 * with an HTML stack trace unless NODE_ENV=production; an unauthenticated
 * caller gets neither. The detail stays in the server log.
 *
 * @param {{ log?: Function, error?: Function }} [logger]
 */
export function createErrorMiddleware(logger = console) {
  // Four parameters: that is how Express recognises an error handler.
  return function errorMiddleware(err, _req, res, _next) {
    const status =
      Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
        ? err.status
        : 500;
    logger.error(`request failed: ${status}`, sanitizeLogValue(err?.type));
    if (res.headersSent) return;
    res.status(status).json({ error: 'request_failed' });
  };
}
