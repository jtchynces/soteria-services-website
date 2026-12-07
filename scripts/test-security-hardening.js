const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Readable } = require('node:stream');
const { spawn } = require('node:child_process');
const net = require('node:net');

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const headerGroup = (vercel.headers || []).find((group) => group.source === '/(.*)');
assert.ok(headerGroup, 'vercel.json must send security headers for every path');
const headers = Object.fromEntries((headerGroup.headers || []).map((header) => [header.key, header.value]));

assert.match(headers['Content-Security-Policy'], /frame-ancestors 'none'/);
assert.match(headers['Content-Security-Policy'], /base-uri 'self'/);
assert.match(headers['Content-Security-Policy'], /object-src 'none'/);
assert.match(headers['Content-Security-Policy'], /default-src 'self'/);
assert.match(headers['Content-Security-Policy'], /script-src [^;]*'self'/);
assert.match(headers['Content-Security-Policy'], /style-src /);
assert.match(headers['Content-Security-Policy'], /img-src [^;]*https:\/\/cdn\.shopify\.com/);
assert.match(headers['Content-Security-Policy'], /img-src [^;]*https:\/\/\*\.supabase\.co/);
assert.match(headers['Content-Security-Policy'], /connect-src [^;]*https:\/\/\*\.supabase\.co/);
assert.match(headers['Content-Security-Policy'], /connect-src [^;]*wss:\/\/\*\.supabase\.co/);
assert.match(headers['Content-Security-Policy'], /font-src 'self'/);
assert.match(headers['Content-Security-Policy'], /form-action [^;]*'self'/);
assert.match(headers['Content-Security-Policy'], /form-action [^;]*https:\/\/checkout\.stripe\.com/);
assert.match(headers['Content-Security-Policy'], /https:\/\/ws1\.postescanada-canadapost\.ca/);
assert.equal(headers['X-Frame-Options'], 'DENY');
assert.equal(headers['X-Content-Type-Options'], 'nosniff');
assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
assert.equal(headers['Strict-Transport-Security'], 'max-age=63072000');
assert.doesNotMatch(headers['Strict-Transport-Security'], /includeSubDomains|preload/);

const migration = fs.readFileSync('supabase/migrations/012_customer_signup_rls.sql', 'utf8');
assert.match(migration, /insert into public\.roles \(name, description\)/);
assert.match(migration, /'customer'/);
assert.match(migration, /on conflict \(name\) do nothing/i);
assert.match(migration, /create or replace function public\.handle_new_user\(\)/i);
assert.match(migration, /security definer/i);
assert.match(migration, /set search_path = public/i);
assert.match(migration, /'customer'/);
assert.doesNotMatch(migration, /raw_user_meta_data\s*->>\s*'role'/);
assert.doesNotMatch(migration, /raw_user_meta_data->>'role'/);
assert.doesNotMatch(migration, /in \('administrator', 'editor'\)/);
assert.match(migration, /drop policy if exists "Service role writes orders" on public\.orders;/i);
assert.match(migration, /drop policy if exists "Public can submit quote requests" on public\.quote_requests;/i);
assert.match(migration, /drop policy if exists marketing_quote_requests_public_insert on public\.quote_requests;/i);
assert.doesNotMatch(migration, /create policy/i);
const numbered = fs.readdirSync('supabase/migrations').filter((name) => /^\d+_/.test(name)).sort();
assert.equal(numbered[numbered.length - 1], '013_first_aid_quote_only_courses.sql');
const quoteOnlyCourses = fs.readFileSync('supabase/migrations/013_first_aid_quote_only_courses.sql', 'utf8');
assert.match(quoteOnlyCourses, /mode = 'request_quote'/);
assert.doesNotMatch(quoteOnlyCourses, /create policy|grant |amount\s*=/i);

const { canEdit, canAdmin } = require('../lib/content');
assert.equal(canEdit({ role: 'customer' }), false);
assert.equal(canAdmin({ role: 'customer' }), false);
assert.equal(canEdit({ role: 'editor' }), true);
assert.equal(canEdit({ role: 'administrator' }), true);
assert.equal(canAdmin({ role: 'administrator' }), true);
assert.equal(canAdmin({ role: 'editor' }), false);

const invites = [];
const upserts = [];
const supabasePath = require.resolve('@supabase/supabase-js');
require.cache[supabasePath] = {
  id: supabasePath,
  filename: supabasePath,
  loaded: true,
  exports: {
    createClient: () => ({
      auth: {
        getUser: async () => ({ data: { user: { id: 'admin-user' } }, error: null }),
        admin: {
          inviteUserByEmail: async (email, options) => {
            invites.push({ email, options });
            return { data: { user: { id: 'invited-user' } }, error: null };
          }
        }
      },
      from() {
        return {
          select() { return this; },
          eq() { return this; },
          single: async () => ({ data: { role: 'administrator' }, error: null }),
          upsert: async (row) => {
            upserts.push(row);
            return { error: null };
          }
        };
      }
    })
  }
};
process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-test';
delete require.cache[require.resolve('../lib/auth')];
const { inviteUserHandler } = require('../lib/auth');

function request(body) {
  const req = Readable.from([JSON.stringify(body)]);
  req.method = 'POST';
  req.headers = { authorization: 'Bearer admin-token' };
  return req;
}

async function call(body) {
  let status;
  let payload;
  const res = {
    writeHead(code) { status = code; },
    end(data) { payload = JSON.parse(data); }
  };
  await inviteUserHandler(request(body), res);
  return { status, payload };
}

(async () => {
  const editor = await call({ email: 'editor@example.com', fullName: 'Editor Person', role: 'editor' });
  assert.equal(editor.status, 200);
  assert.equal(editor.payload.role, 'editor');
  assert.deepEqual(invites[0].options.data, { full_name: 'Editor Person' });
  assert.equal(Object.prototype.hasOwnProperty.call(invites[0].options.data, 'role'), false);
  assert.deepEqual(upserts[0], {
    id: 'invited-user',
    email: 'editor@example.com',
    full_name: 'Editor Person',
    role: 'editor'
  });

  const administrator = await call({ email: 'admin@example.com', fullName: 'Admin Person', role: 'administrator' });
  assert.equal(administrator.status, 200);
  assert.equal(upserts[1].role, 'administrator');
  assert.equal(Object.prototype.hasOwnProperty.call(invites[1].options.data, 'role'), false);

  const port = await new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject).listen(0, '127.0.0.1', () => {
      const chosen = probe.address().port;
      probe.close(() => resolve(chosen));
    });
  });
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Server did not start')), 10000);
      child.stdout.on('data', (chunk) => {
        if (String(chunk).includes('site running')) {
          clearTimeout(timeout);
          resolve();
        }
      });
      child.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error('Server exited: ' + code));
      });
    });
    const response = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-security-policy'), headers['Content-Security-Policy']);
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(response.headers.get('permissions-policy'), headers['Permissions-Policy']);
    assert.equal(response.headers.get('strict-transport-security'), 'max-age=63072000');
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await stopped;
    }
  }

  console.log('Security header and signup hardening checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
