import { spawn } from 'child_process';
import { randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { createServer } from 'http';
import { AddressInfo } from 'net';
import { dirname, join } from 'path';
import { GitDiff } from './git_diff';
import { diffPage } from './diff_page';
import { MessageType, println } from './cmd_utils';

const { html, parse }: {
    html: (files: { blocks: unknown[] }[], options: { outputFormat: string; drawFileList: boolean; matching: string }) => string;
    parse: (patch: string) => { blocks: unknown[] }[];
} = require('diff2html');

class DiffServer {
    start(projects: { name: string; directory: string }[], openBrowser: boolean): void {
        const initial = new GitDiff(projects);
        if (!initial.files.length) {
            for (const error of initial.errors) println(error, MessageType.error);
            if (initial.errors.length) {
                process.exitCode = 1;
            } else {
                println('all clear', MessageType.info);
            }
            return;
        }

        let diff: GitDiff | undefined;
        let revision = 0;
        const token = randomBytes(24).toString('hex');
        const nonce = randomBytes(16).toString('base64');
        const root = `/${token}/`;
        const stylesheet = readFileSync(require.resolve('diff2html/bundles/css/diff2html.min.css'));
        const monacoDirectory = join(dirname(require.resolve('monaco-editor/package.json')), 'min', 'vs');
        const server = createServer(async (request, response) => {
            const { port } = server.address() as AddressInfo;
            response.setHeader('Cache-Control', 'no-store');
            response.setHeader('Referrer-Policy', 'no-referrer');
            response.setHeader('X-Content-Type-Options', 'nosniff');
            response.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self'; font-src 'self'; frame-ancestors 'none'`);
            const send = (status: number, type: string, body: string | Buffer) => {
                response.writeHead(status, { 'Content-Type': type });
                response.end(body);
            };

            if (request.headers.host !== `127.0.0.1:${port}`) {
                return send(403, 'text/plain', 'Forbidden');
            }
            const edit = request.url?.startsWith(root) && /^edit\/(\d+)\/(\d+)$/.exec(request.url.slice(root.length));
            if (edit && diff?.files[Number(edit[2])]) {
                if (Number(edit[1]) !== revision) return send(409, 'text/plain', 'Refresh the page before editing.');
                try {
                    if (request.method === 'POST') {
                        if (request.headers.origin !== `http://127.0.0.1:${port}` || request.headers['content-type'] !== 'application/json') {
                            return send(403, 'text/plain', 'Forbidden');
                        }
                        const chunks: Buffer[] = [];
                        let size = 0;
                        for await (const chunk of request) {
                            size += chunk.length;
                            if (size <= 4 * 1024 * 1024) chunks.push(chunk);
                        }
                        if (size > 4 * 1024 * 1024) return send(413, 'text/plain', 'Edit is too large.');
                        const update = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                        if (typeof update?.text !== 'string' || typeof update.version !== 'string') return send(400, 'text/plain', 'Invalid edit.');
                        if (Number(edit[1]) !== revision) return send(409, 'text/plain', 'Refresh the page before saving.');
                        diff.edit(Number(edit[2]), update);
                        return send(204, 'text/plain', '');
                    }
                    if (request.method === 'GET') {
                        const id = Number(edit[2]);
                        return send(200, 'application/json', JSON.stringify(diff.textDiff(id, false)));
                    }
                } catch (error) {
                    return send(409, 'text/plain; charset=utf-8', error.message);
                }
            }
            const revert = request.url?.startsWith(root) && /^revert\/(\d+)\/(\d+)$/.exec(request.url.slice(root.length));
            if (revert && diff?.files[Number(revert[2])]) {
                if (request.method !== 'POST') return send(405, 'text/plain', 'Method not allowed');
                if (request.headers.origin !== `http://127.0.0.1:${port}`) return send(403, 'text/plain', 'Forbidden');
                if (Number(revert[1]) !== revision) return send(409, 'text/plain', 'Refresh the page before reverting.');
                try {
                    diff.revert(Number(revert[2]));
                    return send(204, 'text/plain', '');
                } catch (error) {
                    return send(409, 'text/plain; charset=utf-8', error.message);
                }
            }
            if (request.method !== 'GET') return send(405, 'text/plain', 'Method not allowed');
            const asset = request.url?.startsWith(`${root}vs/`) && /^((?:[\w-]+\/)*[\w.-]+\.(js|css|ttf))$/.exec(request.url.slice(root.length + 3));
            if (asset) {
                const types = { js: 'text/javascript', css: 'text/css', ttf: 'font/ttf' };
                try {
                    return send(200, types[asset[2] as keyof typeof types], readFileSync(join(monacoDirectory, asset[1])));
                } catch {
                    return send(404, 'text/plain', 'Not found');
                }
            }
            if (request.url === root) return send(200, 'text/html; charset=utf-8', diffPage(nonce));
            if (request.url === `${root}style.css`) return send(200, 'text/css', stylesheet);
            if (request.url === `${root}files`) {
                diff = new GitDiff(projects);
                revision++;
                return send(200, 'application/json', JSON.stringify({ files: diff.files, errors: diff.errors, revision }));
            }
            const match = request.url?.startsWith(root) && /^patch\/(\d+)\/(\d+)\/(staged|working)(\/full)?$/.exec(request.url.slice(root.length));
            if (!match || !diff) return send(404, 'text/plain', 'Not found');
            if (Number(match[1]) !== revision) return send(409, 'text/plain', 'The file list has changed. Refresh the page.');
            if (!diff.files[Number(match[2])]) return send(404, 'text/plain', 'Not found');

            try {
                const patch = diff.patch(Number(match[2]), match[3] === 'staged', Boolean(match[4]));
                if (!/^(Binary files .* differ|GIT binary patch)$/m.test(patch)) {
                    try {
                        const source = diff.textDiff(Number(match[2]), match[3] === 'staged');
                        if (source.baseline !== source.text) {
                            return send(200, 'application/json', JSON.stringify({ source }));
                        }
                    } catch {
                        // unsupported text snapshots use the Git patch fallback
                    }
                }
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