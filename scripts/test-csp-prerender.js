const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { PUBLIC_PRERENDER_ROUTES } = require('../lib/prerender');

function chromeBinary() {
  const candidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/local/bin/google-chrome',
    '/opt/google/chrome/chrome'
  ];
  return candidates.find((file) => fs.existsSync(file)) || '';
}

function unusedPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject).listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

function waitForHttp(url, timeoutMs) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      fetch(url).then((response) => {
        if (response.ok) resolve();
        else if (Date.now() - started > timeoutMs) reject(new Error('Timed out waiting for ' + url));
        else setTimeout(tick, 100);
      }).catch(() => {
        if (Date.now() - started > timeoutMs) reject(new Error('Timed out waiting for ' + url));
        else setTimeout(tick, 100);
      });
    };
    tick();
  });
}

function cdp(ws) {
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message || JSON.stringify(message.error)));
      else resolve(message.result || {});
      return;
    }
    for (const listener of listeners) listener(message);
  });
  return {
    send(method, params = {}) {
      const messageId = ++id;
      ws.send(JSON.stringify({ id: messageId, method, params }));
      return new Promise((resolve, reject) => pending.set(messageId, { resolve, reject }));
    },
    once(method, timeoutMs) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Timed out waiting for ' + method)), timeoutMs);
        const listener = (message) => {
          if (message.method !== method) return;
          clearTimeout(timer);
          listeners.splice(listeners.indexOf(listener), 1);
          resolve(message.params || {});
        };
        listeners.push(listener);
      });
    }
  };
}

async function inspect(page, url) {
  const loaded = page.once('Page.loadEventFired', 30000);
  await page.send('Page.navigate', { url });
  await loaded;
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const evaluated = await page.send('Runtime.evaluate', {
    expression: `JSON.stringify({
      title: document.title,
      main: (document.querySelector('main#app') || {}).innerHTML || '',
      violations: window.__cspViolations || null
    })`,
    returnByValue: true
  });
  if (!evaluated.result || evaluated.result.subtype === 'error') {
    throw new Error('Could not read CSP violations for ' + url + ': ' + JSON.stringify(evaluated));
  }
  return JSON.parse(evaluated.result.value);
}

(async () => {
  const binary = chromeBinary();
  assert.ok(binary, 'Headless Chrome is required to verify Content-Security-Policy.');
  const port = await unusedPort();
  const debugPort = await unusedPort();
  const child = spawn(process.execPath, ['server.js', '--local-preview'], {
    env: {
      ...process.env,
      PORT: String(port),
      NODE_ENV: 'test',
      PUBLIC_SITE_MODE: 'live',
      SUPABASE_URL: '',
      VITE_SUPABASE_URL: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
      SUPABASE_ANON_KEY: '',
      VITE_SUPABASE_ANON_KEY: '',
      STRIPE_SECRET_KEY: '',
      STRIPE_WEBHOOK_SECRET: '',
      ADDRESSCOMPLETE_API_KEY: ''
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'soteria-csp-'));
  const chrome = spawn(binary, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--user-data-dir=' + userData,
    '--remote-debugging-port=' + debugPort,
    'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let chromeLog = '';
  chrome.stderr.on('data', (chunk) => { chromeLog += chunk; });
  let socket;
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
    await waitForHttp('http://127.0.0.1:' + debugPort + '/json/version', 15000);
    const created = await fetch('http://127.0.0.1:' + debugPort + '/json/new?' + encodeURIComponent('about:blank'), { method: 'PUT' });
    const createdBody = await created.text();
    let target;
    try { target = JSON.parse(createdBody); } catch (error) {
      throw new Error('Chrome did not open a debugging target: ' + createdBody.slice(0, 300));
    }
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    const page = cdp(socket);
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__cspViolations = [];
document.addEventListener('securitypolicyviolation', (event) => {
  window.__cspViolations.push({
    directive: event.effectiveDirective || event.violatedDirective || '',
    blocked: event.blockedURI || '',
    source: event.sourceFile || '',
    line: event.lineNumber || 0,
    sample: event.sample || ''
  });
});`
    });
    for (const route of PUBLIC_PRERENDER_ROUTES) {
      const url = 'http://127.0.0.1:' + port + route;
      const report = await inspect(page, url);
      assert.ok(report.violations, 'CSP listener did not run for ' + route);
      assert.deepEqual(report.violations, [], route + ' CSP violations: ' + JSON.stringify(report.violations));
      assert.match(report.main, /<h1[\s>]/, route);
      assert.doesNotMatch(report.main, /launching soon/, route);
      if (route === '/courses') {
        assert.match(report.main, /Lambton County \(Sarnia\), Chatham-Kent \(Chatham\), and Essex County \(Windsor\)/);
      }
    }
  } catch (error) {
    if (chromeLog) error.message += '\nChrome: ' + chromeLog.slice(-2000);
    throw error;
  } finally {
    try { if (socket && socket.readyState === WebSocket.OPEN) socket.close(); } catch (error) {}
    for (const proc of [chrome, child]) {
      if (proc.exitCode === null && proc.signalCode === null) {
        const stopped = new Promise((resolve) => proc.once('exit', resolve));
        proc.kill('SIGKILL');
        await Promise.race([stopped, new Promise((resolve) => setTimeout(resolve, 2000))]);
      }
    }
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch (error) {}
  }
  console.log('Headless Chrome reported no Content-Security-Policy violations.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
