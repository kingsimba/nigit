import { execFileSync, spawnSync } from 'child_process';
import { basename, relative, resolve, sep } from 'path';
import { closeSync, constants, existsSync, fstatSync, ftruncateSync, openSync, readSync, realpathSync, unlinkSync, writeSync } from 'fs';
import { createHash } from 'crypto';
import { GitForAll, WorkspaceNotFoundError } from './git_forall';

export interface DiffFile {
    id: number;
    project: string;
    path: string;
    previousPath?: string;
    status: string;
}

export class GitDiff {
    static projects(workDir: string): { name: string; directory: string }[] {
        try {
            return GitForAll.instance(workDir).exitingGitProjects;
        } catch (error) {
            if (!(error instanceof WorkspaceNotFoundError)) throw error;
        }

        const result = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: workDir, encoding: 'utf8' });
        if (result.error) throw result.error;
        if (result.status !== 0) throw new Error('No nigit workspace or Git working tree found');
        const directory = result.stdout.replace(/\r?\n$/, '');
        return [{ name: basename(directory), directory }];
    }

    readonly files: DiffFile[] = [];
    readonly errors: string[] = [];
    private readonly directories: string[] = [];

    constructor(projects: { name: string; directory: string }[], readonly comparison?: { baseline: string; target?: string }) {
        for (const project of projects) {
            try {
                if (comparison) {
                    const revisions = [comparison.baseline, ...(comparison.target ? [comparison.target] : [])];
                    if (!revisions.every(revision => /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision))) throw new Error('Invalid commit ID');
                    const run = (args: string[]) => execFileSync('git', args, {
                        cwd: project.directory, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
                    }).split('\0');
                    const records = run(['diff', '--name-status', '--no-renames', '-z', ...revisions, '--']);
                    const paths = new Set<string>();
                    const add = (path: string, status: string) => {
                        paths.add(path);
                        this.directories.push(project.directory);
                        this.files.push({ id: this.files.length, project: project.name, path, status });
                    };
                    for (let index = 0; records[index]; index += 2) add(records[index + 1], ` ${records[index]}`);
                    if (!comparison.target) {
                        for (const path of run(['ls-files', '--others', '--exclude-standard', '-z'])) {
                            if (path && !paths.has(path)) add(path, '??');
                        }
                    }
                    continue;
                }
                const records = execFileSync('git', ['--no-optional-locks', 'status', '--porcelain=v1', '-z', '--untracked-files=all'], {
                    cwd: project.directory, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
                }).split('\0');
                for (let index = 0; records[index]; index++) {
                    const status = records[index].slice(0, 2);
                    const path = records[index].slice(3);
                    const previousPath = /[RC]/.test(status) ? records[++index] : undefined;
                    this.directories.push(project.directory);
                    this.files.push({ id: this.files.length, project: project.name, path, previousPath, status });
                }
            } catch (error) {
                this.errors.push(`${project.name}: ${error.message}`);
            }
        }
    }

    edit(id: number, update?: { text: string; version: string }): { text: string; version: string } {
        if (this.comparison?.target) throw new Error('Commit comparisons are read-only');
        const file = this.files[id];
        if (file.status[1] === 'D') throw new Error('Deleted files cannot be edited');
        const root = realpathSync(this.directories[id]);
        const path = resolve(root, file.path);
        const local = relative(root, path);
        if (!local || local === '..' || local.startsWith('..' + sep) || realpathSync(path) !== path) {
            throw new Error('Only regular worktree files can be edited');
        }
        const limit = 512 * 1024;
        const fd = openSync(path, (update ? constants.O_RDWR : constants.O_RDONLY) | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        try {
            const stat = fstatSync(fd);
            if (!stat.isFile() || stat.nlink !== 1 || stat.size > limit) throw new Error('File is not an editable text file');
            const buffer = Buffer.alloc(limit + 1);
            let size = 0;
            while (size < buffer.length) {
                const count = readSync(fd, buffer, size, buffer.length - size, size);
                if (!count) break;
                size += count;
            }
            const bytes = buffer.subarray(0, size);
            const text = bytes.toString('utf8');
            if (size > limit || text.includes('\0') || !Buffer.from(text).equals(bytes) || /\r(?!\n)/.test(text) || (/\r\n/.test(text) && /(^|[^\r])\n/.test(text))) {
                throw new Error('File is not supported UTF-8 text');
            }
            const version = createHash('sha256').update(bytes).digest('hex');
            if (update) {
                if (version !== update.version) throw new Error('File changed on disk. Reopen it before saving.');
                const output = Buffer.from(/\r\n/.test(text) ? update.text.replace(/\r?\n/g, '\r\n') : update.text);
                if (output.length > limit || output.includes(0)) throw new Error('Invalid or oversized text');
                let written = 0;
                while (written < output.length) written += writeSync(fd, output, written, output.length - written, written);
                ftruncateSync(fd, output.length);
            }
            return { text, version };
        } finally {
            closeSync(fd);
        }
    }

    textDiff(id: number, staged: boolean): { baseline: string; text: string; version?: string } {
        const file = this.files[id];
        const status = file.status[staged ? 0 : 1];
        const baselinePath = /[RC]/.test(status) ? file.previousPath : file.path;
        const read = (ref: string) => {
            const bytes = execFileSync('git', ['show', ref], { cwd: this.directories[id], maxBuffer: 512 * 1024 });
            const text = bytes.toString('utf8');
            if (text.includes('\0') || !Buffer.from(text).equals(bytes)) throw new Error('Not UTF-8 text');
            return text;
        };
        const baseline = file.status === '??' || status === 'A' ? '' : read(`${this.comparison?.baseline ?? (staged ? 'HEAD' : '')}:${baselinePath}`);
        if (status === 'D') return { baseline, text: '' };
        if (this.comparison?.target) return { baseline, text: read(`${this.comparison.target}:${file.path}`) };
        if (staged) return { baseline, text: read(`:${file.path}`) };
        return { baseline, ...this.edit(id) };
    }

    revert(id: number): void {
        if (this.comparison) throw new Error('Revert is unavailable in comparisons');
        const file = this.files[id];
        const cwd = this.directories[id];
        const root = realpathSync(cwd);
        const path = resolve(root, file.path);
        const local = relative(root, path);
        if (!local || local === '..' || local.startsWith('..' + sep)) {
            throw new Error('Only regular worktree files can be reverted');
        }
        const isNew = file.status === '??' || file.status[0] === 'A';
        const isDeleted = !isNew && (file.status[0] === 'D' || file.status[1] === 'D');
        const isModified = !isNew && !isDeleted && (file.status[0] === 'M' || file.status[1] === 'M');
        if (!isNew && !isDeleted && !isModified) {
            throw new Error('Only new, modified, or deleted files can be reverted');
        }
        if (isNew) {
            if (file.status[0] === 'A') {
                execFileSync('git', ['rm', '-f', '--cached', '--ignore-unmatch', '--', file.path], { cwd });
            }
            if (existsSync(path)) unlinkSync(path);
            return;
        }
        const args = file.status[0] !== ' '
            ? ['restore', '--source=HEAD', '--staged', '--worktree', '--', file.path]
            : ['restore', '--worktree', '--', file.path];
        execFileSync('git', args, { cwd });
    }

    patch(id: number, staged: boolean, full = false): string {
        const file = this.files[id];
        const args = ['--no-optional-locks', '--literal-pathspecs', 'diff', '--no-ext-diff', '--no-textconv', '--no-color'];
        if (full) args.push('--unified=2147483647');
        if (file.status === '??') {
            args.push('--no-index', '--', process.platform === 'win32' ? 'NUL' : '/dev/null', file.path);
        } else {
            if (this.comparison) {
                args.push('--no-renames', this.comparison.baseline);
                if (this.comparison.target) args.push(this.comparison.target);
            } else if (staged) args.push('--cached');
            args.push('--', file.path);
            if (file.previousPath) args.push(file.previousPath);
        }
        const result = spawnSync('git', args, {
            cwd: this.directories[id], encoding: 'utf8', maxBuffer: 2 * 1024 * 1024,
        });
        if (result.error) throw result.error;
        if (result.status !== 0 && !(file.status === '??' && result.status === 1 && !result.stderr)) {
            throw new Error(result.stderr || 'Git diff failed');
        }
        return result.stdout;
    }
}