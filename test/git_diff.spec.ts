import { strict as assert } from 'assert';
import { execFileSync } from 'child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'fs';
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

    it('reverts untracked, staged-new, modified, and deleted files while rejecting renames', () => {
        const repo = mkdtempSync(join(tmpdir(), 'nigit-diff-revert-'));
        const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' });
        try {
            git('init', '-q');
            git('config', 'user.email', 'test@example.com');
            git('config', 'user.name', 'Test');
            writeFileSync(join(repo, 'mod-work.txt'), 'orig-work\n');
            writeFileSync(join(repo, 'mod-staged.txt'), 'orig-staged\n');
            writeFileSync(join(repo, 'del-work.txt'), 'work\n');
            writeFileSync(join(repo, 'del-staged.txt'), 'staged\n');
            writeFileSync(join(repo, 'renamed-old.txt'), 'rename\n');
            git('add', '--', 'mod-work.txt', 'mod-staged.txt', 'del-work.txt', 'del-staged.txt', 'renamed-old.txt');
            git('commit', '-qm', 'init');

            writeFileSync(join(repo, 'untracked.txt'), 'new\n');
            writeFileSync(join(repo, 'added.txt'), 'added\n');
            git('add', '--', 'added.txt');
            unlinkSync(join(repo, 'del-work.txt'));
            git('rm', '-q', '--', 'del-staged.txt');
            appendFileSync(join(repo, 'mod-work.txt'), 'mod\n');
            appendFileSync(join(repo, 'mod-staged.txt'), 'staged-mod\n');
            git('add', '--', 'mod-staged.txt');
            appendFileSync(join(repo, 'mod-staged.txt'), 'work-mod\n');
            git('mv', '--', 'renamed-old.txt', 'renamed-new.txt');

            const diff = new GitDiff([{ name: 'repo', directory: repo }]);
            const byPath = new Map(diff.files.map(file => [file.path, file.id]));

            diff.revert(byPath.get('untracked.txt')!);
            assert.equal(existsSync(join(repo, 'untracked.txt')), false);

            diff.revert(byPath.get('added.txt')!);
            assert.equal(existsSync(join(repo, 'added.txt')), false);

            diff.revert(byPath.get('del-work.txt')!);
            assert.equal(readFileSync(join(repo, 'del-work.txt'), 'utf8'), 'work\n');

            diff.revert(byPath.get('del-staged.txt')!);
            assert.equal(readFileSync(join(repo, 'del-staged.txt'), 'utf8'), 'staged\n');

            diff.revert(byPath.get('mod-work.txt')!);
            assert.equal(readFileSync(join(repo, 'mod-work.txt'), 'utf8'), 'orig-work\n');

            diff.revert(byPath.get('mod-staged.txt')!);
            assert.equal(readFileSync(join(repo, 'mod-staged.txt'), 'utf8'), 'orig-staged\n');

            assert.throws(() => diff.revert(byPath.get('renamed-new.txt')!), /Only new, modified, or deleted files/);
            assert.equal(git('status', '--porcelain=v1'), 'R  renamed-old.txt -> renamed-new.txt\n');
        } finally {
            rmdirSync(repo, { recursive: true });
        }
    });
});