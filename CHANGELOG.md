# Changelog

## 1.10.3

- 2026-12-02 nigit: Fix text selection highlighting on added lines in the graph diff
- 2026-12-02 nigit: Update dependencies to address security vulnerabilities
- 2026-12-02 nigit: Hide extra Git references from the commit graph

## 1.10.2

- 2026-12-01 nigit: Fetch remote updates from the commit graph toolbar
- 2026-12-01 nigit: Save diff edits with Ctrl+S and confirm before closing with unsaved changes
- 2026-12-01 nigit: Open graph diffs in a modal and show commits in time order with corrected branch connections
- 2026-12-01 nigit: Show when the working copy is clean in the commit graph
- 2026-12-01 nigit: Support switching, tracking, pushing, and deleting branches from the commit graph
- 2026-12-01 nigit: Combine matching local and remote branch labels and bold the current branch
- 2026-12-01 nigit: Add browser commit graph viewer with commit details and diff comparison

## 1.10.0

- 2026-11-30 nigit: Print `all clear` instead of opening the browser when `nigit diff` finds no changes
- 2026-11-30 nigit: Add full-file diff and worktree editing to the browser viewer
- 2026-11-30 nigit: Unify text diff rendering with syntax highlighting and change markers
- 2026-11-30 nigit: Support resizing the browser diff file list

## 1.9.0

- 2026-11-30 nigit: Add a read-only browser diff viewer for nigit workspaces and standalone Git repositories
  with file list updates on page refresh

## 1.8.10

- 2026-10-26 nigit: Fix `nigit checkout` mixing branch names with commit ids in
  the project list

## 1.8.9

- 2026-10-26 nigit: Fix `checkout --no-local` sticking to a stale local branch
  when the branch name contains a slash

## 1.8.8

- 2026-10-07 nigit: Add `--no-local` to `nigit checkout`, checking out the resolved remote ref with a detached HEAD
- 2026-10-07 nigit: Add `--prune-tags` to `nigit fetch`, syncing local tags with the remote
- 2026-10-07 nigit: Fix `nigit fetch --prune` not passing `--prune` to git

## 1.8.6

- 2026-08-16 nigit: Add tab completion via the 'completion' command

## 1.8.5

- 2026-08-16 nigit: Support pushing a tag with 'nigit push <tag>'
- 2026-08-16 nigit: Fix 'checkout-info' parsing of commit messages containing brackets
- 2026-08-16 nigit: Switch package manager to pnpm

## 1.8.3

- 2022-06-29 Add `-t --tags, -f --force` to `nigit fetch`. For example, use `nigit fetch -t -f` to update all local tags.

## 1.8.2

- 2022-06-17 Allow any tag name. Remove format validation.

## 1.8.1

- 2022-05-09 Remove branch name in `dump-info` command.

## 1.8.0

- 2022-02-23 Add 'nigit push' command.
- 2022-02-23 Fix 'nigit start'. It should not use '-t' in 'git checkout -b XXX -t'. Upstream should be set with 'git push -u', later when 'nigit push'.
- 2022-02-23 Fix output of 'nigit start'. It should print 'Switched to a new branch xxx'

## 1.7.2

- 2021-09-14 Fix 'nigit checkout origin/xxxx'.
- 2021-09-14 Fix 'nigit fetch --prune' when the current branch is origin/xxx.

## 1.7.0

- 2021-09-13 Add 'nigit dump-info'.
- 2021-09-13 Improve output of 'nigit checkout-info'.

## 1.6.0

- 2021-09-02 Add 'nigit fetch --prune'.

## 1.5.11

- 2021-02-04 Fixed nigit pull. It should not skip the main project.

## 1.5.10

- 2021-01-06 Support --skip-main for 'pull' command.

## 1.5.8

- 2020-12-28 Use at most 5 concurrent tasks for 'nigit pull'. Because some servers may reject SSH connections with "error: kex_exchange_identification: Connection closed by remote host"

## 1.5.2

- 2020-07-21 Bug fix: Make it work under Linux.

## 1.5.0

- 2020-07-21 Add 'clean' command.

## 1.4.0

- 2020-07-17 Add 'tag' command.

## 1.3.2

- 2020-07-14 Fixed bug #2: Field "name" doesn't work properly for .zip project

## 1.3.0

- 2020-07-01 Support "nigit start" to create branches.

## 1.1.0

- 2020-06-18 Make the output of 'branch' and 'checkout' command more readable.

## 1.0.1

- 2020-04-23 Support '--force' in 'nigit checkout'. It will discard local changes.
