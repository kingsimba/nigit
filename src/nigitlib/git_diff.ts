import { execFileSync, spawnSync } from 'child_process';
import { basename } from 'path';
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

    constructor(projects: { name: string; directory: string }[]) {
        for (const project of projects) {
            try {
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

    patch(id: number, staged: boolean): string {
        const file = this.files[id];
        const args = ['--no-optional-locks', '--literal-pathspecs', 'diff', '--no-ext-diff', '--no-textconv', '--no-color'];
        if (file.status === '??') {
            args.push('--no-index', '--', process.platform === 'win32' ? 'NUL' : '/dev/null', file.path);
        } else {
            if (staged) args.push('--cached');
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