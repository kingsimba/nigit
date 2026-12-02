import { execFile, execFileSync, spawn, spawnSync } from 'child_process';
import { promisify } from 'util';
import { randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { createServer } from 'http';
import { AddressInfo } from 'net';
import { dirname, join } from 'path';
import { GitDiff } from './git_diff';
import { diffPage } from './diff_page';
import { graphPage } from './graph_page';
import { MessageType, println } from './cmd_utils';

const runGit = promisify(execFile);

export async function graphBranchAction(cwd: string, input: Record<string, unknown>): Promise<void> {
    const git = async (...args: string[]) => (await runGit('git', args, { cwd })).stdout.trim();
    const { action, branch, remote, force, expected } = input;
    if (action === 'fetch') {
        await git('fetch');
        return;
    }
    if (typeof branch !== 'string' || !branch || branch.startsWith('-') || branch === 'HEAD') throw new Error('Invalid branch name.');
    const localRef = 'refs/heads/' + branch;
    await git('check-ref-format', localRef);
    if (remote !== undefined && (typeof remote !== 'string' || remote.startsWith('-') || !(await git('remote')).split('\n').includes(remote))) {
        throw new Error('Unknown remote.');
    }
    const trackingRef = 'refs/remotes/' + remote + '/' + branch;
    const current = await git('symbolic-ref', '-q', 'HEAD').catch(() => '');
    switch (action) {
        case 'switch':
            await git('show-ref', '--verify', localRef);
            await git('switch', '--no-guess', '--', branch);
            return;
        case 'track':
        case 'replace':
            if (!remote) throw new Error('Select a remote.');
            await git('show-ref', '--verify', trackingRef);
            await git('switch', action === 'replace' ? '-C' : '-c', branch, '--track', '--', trackingRef);
            return;
        case 'delete-local':
            if (current === localRef) throw new Error('Cannot delete the current branch.');
            await git('branch', force === true ? '-D' : '-d', '--', branch);
            return;
        case 'push':
        case 'delete-remote': {
            if (!remote) throw new Error('Select a remote.');
            if (action === 'delete-remote' && (current === localRef || !expected)) throw new Error('Cannot delete this remote branch.');
            if (typeof expected !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})?$/.test(expected)) throw new Error('Invalid remote lease.');
            if (action === 'push') await git('show-ref', '--verify', localRef);
            await git('push', '--force-with-lease=' + localRef + ':' + expected, '--', remote,
                (action === 'push' ? localRef : '') + ':' + localRef);
            return;
        }
        default:
            throw new Error('Unknown branch operation.');
    }
}

const { html, parse }: {
    html: (files: { blocks: unknown[] }[], options: { outputFormat: string; drawFileList: boolean; matching: string }) => string;
    parse: (patch: string) => { blocks: unknown[] }[];
} = require('diff2html');

class DiffServer {
    start(projects: { name: string; directory: string }[], openBrowser: boolean, graph = false): void {
        const initial = graph ? undefined : new GitDiff(projects);
        if (initial && !initial.files.length) {
            for (const error of initial.errors) println(error, MessageType.error);
            if (initial.errors.length) {
                process.exitCode = 1;
            } else {
                println('all clear', MessageType.info);
            }
            return;
        }

        let revision = 0;
        const views = new Map<string, { diff: GitDiff; revision: number }>();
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
            const contentPolicy = `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self'; font-src 'self'`;
            response.setHeader('Content-Security-Policy', `${contentPolicy}; frame-ancestors 'none'`);
            const send = (status: number, type: string, body: string | Buffer) => {
                response.writeHead(status, { 'Content-Type': type });
                response.end(body);
            };

            if (request.headers.host !== `127.0.0.1:${port}`) {
                return send(403, 'text/plain', 'Forbidden');
            }
            if (!request.url?.startsWith(root)) return send(404, 'text/plain', 'Not found');
            let route = request.url.slice(root.length);
            let viewKey = '';
            let viewProjects = projects;
            let comparison: GitDiff['comparison'];
            if (graph) {
                if (request.method === 'GET' && route === '') {
                    response.setHeader('Content-Security-Policy', `${contentPolicy}; frame-ancestors 'none'; frame-src 'self'`);
                    return send(200, 'text/html; charset=utf-8', graphPage(nonce));
                }
                if (request.method === 'GET' && route === 'projects') return send(200, 'application/json', JSON.stringify(projects.map(project => project.name)));
                const branchAction = /^branch\/(\d+)$/.exec(route);
                if (request.method === 'POST' && branchAction && projects[Number(branchAction[1])]) {
                    if (request.headers.origin !== `http://127.0.0.1:${port}` || request.headers['content-type'] !== 'application/json') return send(403, 'text/plain', 'Forbidden');
                    try {
                        const chunks: Buffer[] = [];
                        let size = 0;
                        for await (const chunk of request) {
                            size += chunk.length;
                            if (size > 8192) {
                                send(413, 'text/plain', 'Request is too large.');
                                return;
                            }
                            chunks.push(chunk);
                        }
                        await graphBranchAction(projects[Number(branchAction[1])].directory, JSON.parse(Buffer.concat(chunks).toString('utf8')));
                        return send(204, 'text/plain', '');
                    } catch (error) {
                        return send(409, 'text/plain', error.message);
                    }
                }
                const history = /^history\/(\d+)\/(\d+)$/.exec(route);
                if (request.method === 'GET' && history && projects[Number(history[1])]) {
                    const cwd = projects[Number(history[1])].directory;
                    try {
                        const hasHead = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd }).status === 0;
                        const head = hasHead ? execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim() : '';
                        const log = execFileSync('git', [
                            'log', '--branches', '--remotes', '--tags', '--glob=refs/stas[h]', '--glob=refs/stash/*',
                            '--date-order', '--no-color', '--decorate=full',
                            '--decorate-refs=HEAD', '--decorate-refs=refs/heads/*', '--decorate-refs=refs/remotes/*',
                            '--decorate-refs=refs/tags/*', '--decorate-refs=refs/stash', '--decorate-refs=refs/stash/*',
                            '--format=%H%x00%P%x00%D%x00%ct%x00%an%x00%s',
                            ...(hasHead ? ['HEAD'] : []), '--',
                        ], { cwd, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
                        const commits = log.trimEnd().split('\n').filter(Boolean).map(line => {
                            const [hash, parents, refs, timestamp, author, subject] = line.split('\0');
                            return {
                                hash,
                                parents: parents ? parents.split(' ') : [],
                                refs: refs || '',
                                timestamp: Number(timestamp),
                                author,
                                subject,
                            };
                        }).sort((first, second) => second.timestamp - first.timestamp)
                            .slice(0, Math.min(5000, Number(history[2])));
                        const remotes = (await runGit('git', ['remote'], { cwd })).stdout.trim().split('\n').filter(Boolean);
                        const refs: Record<string, string> = {};
                        const refLines = (await runGit('git', [
                            'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads', 'refs/remotes',
                        ], { cwd })).stdout.trim().split('\n').filter(Boolean);
                        for (const line of refLines) {
                            const [ref, hash] = line.split(' ');
                            refs[ref] = hash;
                        }
                        const workingClean = await runGit('git', [
                            '--no-optional-locks', 'status', '--porcelain=v1', '-z', '--untracked-files=normal',
                        ], { cwd }).then(result => result.stdout.length === 0, () => false);
                        return send(200, 'application/json', JSON.stringify({ head, commits, remotes, refs, workingClean }));
                    } catch (error) {
                        return send(500, 'text/plain; charset=utf-8', error.message);
                    }
                }
                const commitDetail = /^commit\/(\d+)\/([a-f0-9]{40}|[a-f0-9]{64}|working)$/.exec(route);
                if (request.method === 'GET' && commitDetail && projects[Number(commitDetail[1])]) {
                    const project = projects[Number(commitDetail[1])];
                    const cwd = project.directory;
                    const node = commitDetail[2];
                    try {
                        if (node === 'working') {
                            const snapshot = new GitDiff([project]);
                            const stats = new Map<string, { additions: string; deletions: string }>();
                            const hasHead = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd }).status === 0;
                            if (hasHead) {
                                const numstat = execFileSync('git', ['diff', '--no-renames', '--numstat', '-z', 'HEAD', '--'], { cwd, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
                                for (const entry of numstat.split('\0')) {
                                    if (!entry) continue;
                                    const [additions, deletions, ...rest] = entry.split('\t');
                                    if (rest.length) stats.set(rest.join('\t'), { additions, deletions });
                                }
                            }
                            const files = snapshot.files.map(file => {
                                const stat = stats.get(file.path);
                                return {
                                    path: file.path,
                                    status: file.status.trim() || 'M',
                                    additions: stat?.additions,
                                    deletions: stat?.deletions,
                                };
                            });
                            return send(200, 'application/json', JSON.stringify({ working: true, files }));
                        }
                        const meta = execFileSync('git', [
                            'show', '--no-patch', '--format=%H%x00%P%x00%an%x00%ae%x00%cn%x00%ce%x00%at%x00%B', node, '--',
                        ], { cwd, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 });
                        const [hash, parents, authorName, authorEmail, committerName, committerEmail, timestamp, ...messageParts] = meta.split('\0');
                        const statusRaw = execFileSync('git', [
                            'show', '--no-renames', '--first-parent', '--format=', '--name-status', '-z', node, '--',
                        ], { cwd, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }).split('\0');
                        const statusMap = new Map<string, string>();
                        for (let i = 0; statusRaw[i]; i += 2) {
                            statusMap.set(statusRaw[i + 1], statusRaw[i]);
                        }
                        const numstatRaw = execFileSync('git', [
                            'show', '--no-renames', '--first-parent', '--format=', '--numstat', '-z', node, '--',
                        ], { cwd, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }).split('\0');
                        const files: { path: string; status: string; additions: string; deletions: string }[] = [];
                        for (const entry of numstatRaw) {
                            if (!entry) continue;
                            const [additions, deletions, ...rest] = entry.split('\t');
                            const path = rest.join('\t');
                            if (path) files.push({ path, status: statusMap.get(path) || 'M', additions, deletions });
                        }
                        return send(200, 'application/json', JSON.stringify({
                            hash,
                            parents: parents ? parents.split(' ') : [],
                            authorName,
                            authorEmail,
                            committerName,
                            committerEmail,
                            timestamp: Number(timestamp),
                            message: messageParts.join('\0').replace(/\n+$/, ''),
                            files,
                        }));
                    } catch (error) {
                        return send(500, 'text/plain; charset=utf-8', error.message);
                    }
                }
                const compare = /^(compare\/(\d+)\/([a-f0-9]{40}|[a-f0-9]{64})\/([a-f0-9]{40}|[a-f0-9]{64}|working)\/[a-f0-9-]{36}\/)(.*)$/.exec(route);
                if (!compare || !projects[Number(compare[2])]) return send(404, 'text/plain', 'Not found');
                viewKey = compare[1];
                viewProjects = [projects[Number(compare[2])]];
                comparison = { baseline: compare[3], target: compare[4] === 'working' ? undefined : compare[4] };
                route = compare[5];
            }
            const view = views.get(viewKey);
            const diff = view?.diff;
            const edit = /^edit\/(\d+)\/(\d+)$/.exec(route);
            if (edit && view && diff?.files[Number(edit[2])]) {
                if (comparison?.target) return send(405, 'text/plain', 'Commit comparisons are read-only');
                if (Number(edit[1]) !== view.revision) return send(409, 'text/plain', 'Refresh the page before editing.');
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
                        if (view !== views.get(viewKey)) return send(409, 'text/plain', 'Refresh the page before saving.');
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
            const revert = !comparison && /^revert\/(\d+)\/(\d+)$/.exec(route);
            if (revert && view && diff?.files[Number(revert[2])]) {
                if (request.method !== 'POST') return send(405, 'text/plain', 'Method not allowed');
                if (request.headers.origin !== `http://127.0.0.1:${port}`) return send(403, 'text/plain', 'Forbidden');
                if (Number(revert[1]) !== view.revision) return send(409, 'text/plain', 'Refresh the page before reverting.');
                try {
                    diff.revert(Number(revert[2]));
                    return send(204, 'text/plain', '');
                } catch (error) {
                    return send(409, 'text/plain; charset=utf-8', error.message);
                }
            }
            if (request.method !== 'GET') return send(405, 'text/plain', 'Method not allowed');
            const asset = /^vs\/((?:[\w-]+\/)*[\w.-]+\.(js|css|ttf))$/.exec(route);
            if (asset) {
                const types = { js: 'text/javascript', css: 'text/css', ttf: 'font/ttf' };
                try {
                    return send(200, types[asset[2] as keyof typeof types], readFileSync(join(monacoDirectory, asset[1])));
                } catch {
                    return send(404, 'text/plain', 'Not found');
                }
            }
            if (route === '') {
                if (comparison) response.setHeader('Content-Security-Policy', `${contentPolicy}; frame-ancestors 'self'`);
                return send(200, 'text/html; charset=utf-8', diffPage(nonce, Boolean(comparison)));
            }
            if (route === 'style.css') return send(200, 'text/css', stylesheet);
            if (route === 'files') {
                const snapshot = new GitDiff(viewProjects, comparison);
                const current = { diff: snapshot, revision: ++revision };
                views.set(viewKey, current);
                return send(200, 'application/json', JSON.stringify({ files: snapshot.files, errors: snapshot.errors, revision: current.revision }));
            }
            const match = /^patch\/(\d+)\/(\d+)\/(staged|working)(\/full)?$/.exec(route);
            if (!match || !diff) return send(404, 'text/plain', 'Not found');
            if (Number(match[1]) !== view.revision) return send(409, 'text/plain', 'The file list has changed. Refresh the page.');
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
            console.log(`nigit ${graph ? 'graph' : 'diff'}: ${url}\nPress Ctrl+C to stop.`);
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