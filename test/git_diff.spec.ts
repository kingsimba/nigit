import { strict as assert } from 'assert';
import { execFileSync } from 'child_process';
import { appendFileSync, mkdtempSync, rmdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { GitDiff } from '../src/nigitlib/git_diff';

describe('GitDiff', () => {
    it('separates repositories, staged changes, working changes and untracked files', () => {
        const first = mkdtempSync(join(tmpdir(), 'nigit-diff-'));
        const second = mkdtempSync(join(tmpdir(), 'nigit-diff-'));
        const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' });
        try {
            git(first, 'init', '-q');
            git(second, 'init', '-q');
            writeFileSync(join(first, 'a b'), 'staged\n');
            git(first, 'add', '--', 'a b');
            appendFileSync(join(first, 'a b'), 'working\n');
            writeFileSync(join(second, 'a b'), 'untracked\n');
            const before = git(first, 'status', '--porcelain=v1', '-z');
            const diff = new GitDiff([{ name: 'first', directory: first }, { name: 'second', directory: second }]);
            assert.deepEqual(diff.files.map(file => [file.project, file.path, file.status]), [
                ['first', 'a b', 'AM'], ['second', 'a b', '??'],
            ]);
            assert.ok(diff.patch(0, true).includes('+staged'));
            assert.ok(diff.patch(0, false).includes('+working'));
            assert.ok(diff.patch(1, false).includes('+untracked'));
            assert.deepEqual(diff.textDiff(0, true), { baseline: '', text: 'staged\n' });
            assert.equal(diff.textDiff(0, false).baseline, 'staged\n');
            assert.equal(diff.textDiff(0, false).text, 'staged\nworking\n');
            assert.equal(diff.textDiff(1, false).baseline, '');
            assert.equal(diff.textDiff(1, false).text, 'untracked\n');
            assert.equal(git(first, 'status', '--porcelain=v1', '-z'), before);
        } finally {
            rmdirSync(first, { recursive: true });
            rmdirSync(second, { recursive: true });
        }
    });
});