#!/usr/bin/env node
import program from 'commander';
import process from 'process';
import { GitSwitcher } from './nigitlib/git_switcher';
import { GitForAll } from './nigitlib/git_forall';
import { println, print, MessageType, CmdUtils } from './nigitlib/cmd_utils';
import { GitStatus } from './nigitlib/git_status';
import { diffServer } from './nigitlib/diff_server';
import { GitDiff } from './nigitlib/git_diff';
import { GitPull, GitPullOptions } from './nigitlib/git_pull';
import { GitPush } from './nigitlib/git_push';
import { GitProject } from './nigitlib/git_config';
import { GitCheckout, GitCheckoutOptions } from './nigitlib/git_checkout';
import { gitBranch } from './nigitlib/git_branch';
import { GitStart } from './nigitlib/git_start';
import { GitTag } from './nigitlib/git_tag';
import { GitClean, GitCleanOption } from './nigitlib/git_clean';
import { InfoDumper } from './nigitlib/info_dumper';
import { CompletionScript } from './nigitlib/completion';

program
    .command('clone <URL>')
    .description('Clone a main project and all its subprojects')
    .action((url: string) => {
        const cmd = `git clone ${url}`;
        println('> ' + cmd);
        if (CmdUtils.execInConsole(cmd) !== 0) {
            process.exit(1);
        }

        const proj = GitProject.instanceWithUrl(url);
        GitForAll.createWorkspaceFile('.', proj.name);
        GitPull.cmdGitPullOrFetch([], 'pull');
    });

program
    .command('list')
    .description('List all projects')
    .action(() => {
        GitForAll.forAll('.', (projDir, proj) => {
            print(proj.name, MessageType.info);
            print(` => ${proj.url}\n`);
        });
    });

program
    .command('status')
    .description('Run "git status" for all projects')
    .action(() => {
        GitStatus.cmdStatus();
    });

program
    .command('diff')
    .description('View and edit workspace changes in the browser')
    .option('--no-open', 'Print the URL without opening a browser')
    .action((options: { open: boolean }) => {
        diffServer.start(GitDiff.projects('.'), options.open);
    });

program
    .command('graph')
    .description('Browse commits and compare revisions in the browser')
    .option('--no-open', 'Print the URL without opening a browser')
    .action((options: { open: boolean }) => {
        diffServer.start(GitDiff.projects('.'), options.open, true);
    });

program
    .command('branch')
    .description('Show branch information')
    .option('--all', 'Show all branches.')
    .option('-f, --features', 'Also show all feature branches.')
    .action((options: any) => {
        gitBranch.execute(options);
    });

program
    .command('tag')
    .description('management of tags')
    .option('-l, --list <PATTERN>', 'show tags')
    .option('-c, --create [NAME]>', 'create a tag')
    .action((options: any) => {
        if (options.list) {
            GitTag.cmdListTags(options.list);
        } else if (options.create) {
            GitTag.cmdCreateTag(options.create);
        }
    });

program
    .command('pull [projects...]')
    .description('Update all projects to the latest status. Similar with "git pull --ff-only"')
    .option('--skip-main', 'Skip the main project', false)
    .action((projects: string[], options: any) => {
        GitPull.cmdGitPullOrFetch(projects, 'pull', new GitPullOptions(options.skipMain));
    });

program
    .command('push [projects-or-tags...]')
    .description(
        'Push all projects to remote and set up tracking, with "git push origin -u BRANCH_NAME". ' +
        'Pass a tag name (e.g. v1.2.14) to push that tag to all projects.'
    )
    .action((projects: string[], options: any) => {
        GitPush.cmdGitPush(projects);
    });

program
    .command('fetch [projects...]')
    .description('run "git fetch" for all projects')
    .option('--skip-main', 'Skip the main project', false)
    .option('-p --prune', 'Same as "git fetch --prune"', false)
    .option(
        '--prune-tags',
        'Delete local tags that no longer exist on the remote. Implies --prune',
        false
    )
    .option('-t --tags', 'Same as "git fetch --tags"', false)
    .option('-f --force', 'Same as "git fetch --force"', false)
    .action((projects: string[], options: any) => {
        const opts = new GitPullOptions();
        opts.skipMainProject = options.skipMain;
        opts.prune = options.prune;
        opts.pruneTags = options.pruneTags;
        opts.tags = options.tags;
        opts.force = options.force;
        GitPull.cmdGitPullOrFetch(projects, 'fetch', opts);
    });

program
    .command('start <branch> [projects...]')
    .description('create branch for projects')
    .action((branch: string, projects: string[]) => {
        GitStart.cmdStart(branch, projects);
    });

program
    .command('clean')
    .description('remove untracked files')
    .option('-f, --force', 'Use this option to confirm the cleaning')
    .option('-n, --dry', 'Dry run')
    .action((options: GitCleanOption) => {
        GitClean.cmdClean(options);
    });

program
    .command('checkout <BRANCH_NAME>')
    .alias('co')
    .description(
        'Run "git checkout BRANCH_NAME" for all projects.' +
        "If a subproject doesn't have it, fallback to the same branch as the main project."
    )
    .option('--force', 'Discard local modifications')
    .option(
        '--no-local',
        'Check out the resolved remote ref with a detached HEAD, so that no local branch or tag is created. For build servers'
    )
    .action((branchName: string, options: GitCheckoutOptions & { local?: boolean }) => {
        const o = new GitCheckout();
        const exitCode = o.cmdCheckout(branchName, {
            force: options.force === true,
            noLocal: options.local === false,
        });
        if (exitCode != 0) {
            process.exit(exitCode);
        }
    });

program
    .command('checkout-info <FILE>')
    .description('Checkout to branches specified in a .gitinfo file')
    .action((file: string) => {
        const switcher = new GitSwitcher();
        switcher.switchWithGitInfoFile(file);
    });

program
    .command('dump-info [FILE]')
    .description('Dump branch information into a .gitinfo file')
    .action((file: string) => {
        const dumper = new InfoDumper();
        dumper.dump(file);
    });

program
    .command('forall <COMMAND>')
    .description('Run a command on all projects')
    .action((command: string) => {
        GitForAll.cmdGitForAll(command);
    });

program
    .command('completion')
    .description('Print a shell completion script, or install it into your shell config with --install.')
    .option('--zsh', 'Print/install a zsh-compatible script (uses bashcompinit)')
    .option('--install', 'Append the "source" line to your shell config (~/.bashrc or ~/.zshrc)')
    .action((options: any) => {
        if (options.install) {
            println(CompletionScript.install(options.zsh));
        } else {
            process.stdout.write(CompletionScript.generate(options.zsh));
        }
    });

program.exitOverride();
try {
    program.parse(process.argv);
} catch (err) {
    const msg = err.message.startsWith('error: ') ? err.message : 'error: ' + err.message;
    println(msg);
    process.exit(1);
}
