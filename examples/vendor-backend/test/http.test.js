import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createErrorMiddleware,
  LOG_VALUE_MAX,
  sanitizeLogValue,
} from '../lib/http.js';

test('sanitizeLogValue strips control characters and caps the length', () => {
  assert.equal(
    sanitizeLogValue('remauth_abc\r\n[forged] line'),
    'remauth_abc[forged] line',
  );
  assert.equal(sanitizeLogValue('a\u001b[31mred\u0000'), 'a[31mred');
  assert.equal(sanitizeLogValue(undefined), '');
  assert.equal(sanitizeLogValue(42), '42');
  const long = 'x'.repeat(LOG_VALUE_MAX + 50);
  const out = sanitizeLogValue(long);
  assert.equal(out.length, LOG_VALUE_MAX + 1);
  assert.ok(out.endsWith('…'));
});

function fakeResponse() {
  const res = {
    statusCode: 200,
    body: undefined,
    headersSent: false,
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(payload) {
      res.body = payload;
      return res;
    },
  };
  return res;
}

test('the error middleware answers with the status only', () => {
  const logged = [];
  const middleware = createErrorMiddleware({
    error: (...args) => logged.push(args),
  });
  const err = new SyntaxError('Unexpected token } in JSON at position 12');
  err.status = 400;
  err.type = 'entity.parse.failed';
  const res = fakeResponse();
  middleware(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { error: 'request_failed' });
  assert.equal(logged.length, 1);
  assert.ok(!JSON.stringify(res.body).includes('Unexpected token'));
});

test('an error without a usable status is a 500', () => {
  const middleware = createErrorMiddleware({ error() {} });
  for (const err of [
    new Error('boom'),
    { status: 200 },
    { status: 'x' },
    null,
  ]) {
    const res = fakeResponse();
    middleware(err, {}, res, () => {});
    assert.equal(res.statusCode, 500);
  }
});

test('the error middleware does not write when headers were already sent', () => {
  const middleware = createErrorMiddleware({ error() {} });
  const res = fakeResponse();
  res.headersSent = true;
  middleware(new Error('late'), {}, res, () => {});
  assert.equal(res.body, undefined);
});
