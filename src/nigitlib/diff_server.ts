import { spawn } from 'child_process';
import { randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { createServer } from 'http';
import { AddressInfo } from 'net';
import { GitDiff } from './git_diff';
import { diffPage } from './diff_page';

const { html, parse }: {
    html: (files: { blocks: unknown[] }[], options: { outputFormat: string; drawFileList: boolean; matching: string }) => string;
    parse: (patch: string) => { blocks: unknown[] }[];
} = require('diff2html');

class DiffServer {
    start(projects: { name: string; directory: string }[], openBrowser: boolean): void {
        let diff: GitDiff | undefined;
        let revision = 0;
        const token = randomBytes(24).toString('hex');
        const nonce = randomBytes(16).toString('base64');
        const root = `/${token}/`;
        const stylesheet = readFileSync(require.resolve('diff2html/bundles/css/diff2html.min.css'));
        const server = createServer((request, response) => {
            const { port } = server.address() as AddressInfo;
            response.setHeader('Cache-Control', 'no-store');
            response.setHeader('Referrer-Policy', 'no-referrer');
            response.setHeader('X-Content-Type-Options', 'nosniff');
            response.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'`);
            const send = (status: number, type: string, body: string | Buffer) => {
                response.writeHead(status, { 'Content-Type': type });
                response.end(body);
            };

            if (request.method !== 'GET' || request.headers.host !== `127.0.0.1:${port}`) {
                return send(403, 'text/plain', 'Forbidden');
            }
            if (request.url === root) return send(200, 'text/html; charset=utf-8', diffPage(nonce));
            if (request.url === `${root}style.css`) return send(200, 'text/css', stylesheet);
            if (request.url === `${root}files`) {
                diff = new GitDiff(projects);
                revision++;
                return send(200, 'application/json', JSON.stringify({ files: diff.files, errors: diff.errors, revision }));
            }
            const match = request.url?.startsWith(root) && /^patch\/(\d+)\/(\d+)\/(staged|working)$/.exec(request.url.slice(root.length));
            if (!match || !diff) return send(404, 'text/plain', 'Not found');
            if (Number(match[1]) !== revision) return send(409, 'text/plain', 'The file list has changed. Refresh the page.');
            if (!diff.files[Number(match[2])]) return send(404, 'text/plain', 'Not found');

            try {
                const patch = diff.patch(Number(match[2]), match[3] === 'staged');
                const parsed = parse(patch);
                const markup = html(parsed, { outputFormat: 'side-by-side', drawFileList: false, matching: 'none' });
                const message = /^(Binary files .* differ|GIT binary patch)$/m.test(patch)
                    ? 'Binary file changed.' : patch ? 'No text changes.' : 'No changes in this view.';
                send(200, 'application/json', JSON.stringify({ markup: parsed.some(file => file.blocks.length) ? markup : '', message }));
            } catch (error) {
                send(500, 'text/plain; charset=utf-8', error.message);
            }
        });

        server.once('error', error => {
            console.error(error.message);
            process.exitCode = 1;
        });
        server.listen(0, '127.0.0.1', () => {
            const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}${root}`;
            console.log(`nigit diff: ${url}\nPress Ctrl+C to stop.`);
            if (openBrowser) this.openBrowser(url);
        });
    }

    private openBrowser(url: string): void {
        const isWsl = process.platform === 'linux' && Boolean(process.env.WSL_INTEROP || process.env.WSL_DISTRO_NAME);
        const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open'
            : isWsl ? 'explorer.exe' : 'xdg-open';
        this.launchBrowser(command, url, isWsl ? '/mnt/c/Windows/explorer.exe' : undefined);
    }

    private launchBrowser(command: string, url: string, fallback?: string): void {
        const browser = spawn(command, [url], { stdio: 'ignore' });
        browser.once('error', (error: NodeJS.ErrnoException) => {
            if (error.code === 'ENOENT' && fallback) this.launchBrowser(fallback, url);
            else console.error('Could not open the browser. Use the URL above.');
        });
        browser.once('exit', code => {
            if (code !== 0 && !(command.endsWith('explorer.exe') && code === 1)) {
                console.error('Could not open the browser. Use the URL above.');
            }
        });
        browser.unref();
    }
}

export const diffServer = new DiffServer();