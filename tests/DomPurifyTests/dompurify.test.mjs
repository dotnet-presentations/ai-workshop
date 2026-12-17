import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

test('vendored DOMPurify browser regressions', { timeout: 60000 }, async t => {
    const browser = process.env.BROWSER_PATH ?? [
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        '/usr/bin/chromium',
        '/usr/bin/google-chrome',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ].find(existsSync);
    assert.ok(browser, 'Install Edge/Chrome/Chromium or set BROWSER_PATH to its executable.');

    const files = new Map([
        ['/', ['text/html', '<!doctype html><script type="module" src="/cases.mjs"></script>']],
        ['/cases.mjs', ['text/javascript', await readFile(new URL('./browser-cases.mjs', import.meta.url))]],
        ['/purify.es.mjs', ['text/javascript', await readFile(new URL(
            '../../Part 11 - Deployment/GenAiLab/GenAiLab.Web/wwwroot/lib/dompurify/dist/purify.es.mjs',
            import.meta.url,
        ))]],
    ]);
    const server = createServer((request, response) => {
        const file = files.get(request.url);
        response.writeHead(file ? 200 : 404, { 'Content-Type': file?.[0] ?? 'text/plain' });
        response.end(file?.[1] ?? 'Not found');
    });
    const profile = await mkdtemp(join(tmpdir(), 'workshop-dompurify-'));
    try {
        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(0, '127.0.0.1', resolve);
        });
        const { stdout } = await promisify(execFile)(browser, [
            '--headless',
            '--no-first-run',
            `--user-data-dir=${profile}`,
            '--dump-dom',
            `http://127.0.0.1:${server.address().port}/`,
        ], { timeout: 45000, maxBuffer: 1024 * 1024 });
        const encoded = stdout.match(/<pre id="results">([A-Za-z0-9+/=]+)<\/pre>/)?.[1];
        assert.ok(encoded, `Browser did not return test results:\n${stdout}`);
        const results = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
        assert.equal(results.length, 4);
        for (const result of results) {
            await t.test(result.name, () => assert.equal(result.error, null, result.error));
        }
    } finally {
        await new Promise(resolve => server.close(resolve));
        await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    }
});
