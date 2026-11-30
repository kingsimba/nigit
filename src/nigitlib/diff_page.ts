export function diffPage(nonce: string): string {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>nigit diff</title><link rel="stylesheet" href="style.css">
<style nonce="${nonce}">
:root{color-scheme:light;--line:#dde2e5;--ink:#20282d;--muted:#53626b;--accent:#17685a}
*{box-sizing:border-box}body{margin:0;color:var(--ink);font:14px 'Segoe UI',sans-serif;background:#fff}
header{height:48px;display:flex;align-items:center;gap:16px;padding:0 18px;border-bottom:1px solid var(--line);background:#f7f9fa}
header strong{font-size:16px}#count,.message{color:var(--muted)}
main{display:grid;grid-template-columns:minmax(220px,25%) minmax(0,1fr);height:calc(100dvh - 48px)}
nav{overflow:auto;border-right:1px solid var(--line);background:#f7f9fa;padding:10px 8px}
nav details + details{margin-top:10px}
nav summary{cursor:pointer;padding:7px;color:#17483f;background:#d8eae5;border-bottom:1px solid #accfc4;font-weight:700;overflow-wrap:anywhere}
.directory-label{margin-top:6px;padding:4px 7px;color:var(--muted);background:#edf1f3;font:600 12px monospace;overflow-wrap:anywhere}
button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:1px solid transparent;border-radius:4px}
nav button{display:flex;text-align:left;align-items:baseline;gap:8px;width:100%;padding:5px 6px;overflow-wrap:anywhere}
button:hover{background:#e9eef0}button[aria-pressed=true]{background:#e1f1ec;color:var(--accent);border-color:#b8dcd0}
nav button[aria-current=true]{background:#edf3f1;box-shadow:inset 2px 0 #9ebfb5}
.badge{margin-left:auto;color:var(--muted);white-space:pre;font:12px monospace}.filename{min-width:0}
.badge .added,nav button:has(.badge .added) .filename{color:#216c42}
.badge .deleted,nav button:has(.badge .deleted) .filename{color:#a52d37}
article{min-width:0;display:flex;flex-direction:column;overflow:hidden}.toolbar{padding:10px 14px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;flex-wrap:wrap}
h1{font-size:14px;margin:0;overflow-wrap:anywhere;min-width:0}#modes button{padding:4px 8px}#patch{overflow:auto;min-height:0;flex:1}
.message{padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}.d2h-wrapper,.d2h-file-wrapper{margin:0;border:0}.d2h-file-header{display:none}.d2h-code-side-line{font-size:13px}
.d2h-file-side-diff{position:relative}
@media(max-width:650px){main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(90px,28%) minmax(0,1fr)}nav{border-right:0;border-bottom:1px solid var(--line)}.d2h-file-side-diff{min-width:50%}}
</style></head><body>
<header><strong>nigit diff</strong><span id="count"></span></header>
<main><nav id="files" aria-label="Changed files"></nav><article><div class="toolbar"><h1 id="selected">Workspace changes</h1><div id="modes" aria-label="Diff view"></div></div><div id="patch" aria-live="polite"></div></article></main>
<script nonce="${nonce}">
const files = document.getElementById('files');
const modes = document.getElementById('modes');
const patch = document.getElementById('patch');
let activeButton, requestVersion = 0;
const paneResizeObserver = new ResizeObserver(() => updateScrollRanges());

function updateScrollRanges() {
    for (const fileDiff of patch.querySelectorAll('.d2h-files-diff')) {
        const panes = [...fileDiff.querySelectorAll('.d2h-file-side-diff')];
        const wrappers = panes.map(pane => pane.querySelector('.d2h-code-wrapper'));
        if (wrappers.length !== 2 || wrappers.some(wrapper => !wrapper)) continue;
        const position = Math.max(...panes.map(pane => pane.scrollLeft));
        for (const wrapper of wrappers) wrapper.style.minWidth = '';
        const range = Math.max(...panes.map(pane => pane.scrollWidth - pane.clientWidth));
        wrappers.forEach((wrapper, index) => {
            wrapper.style.minWidth = (panes[index].clientWidth + range) + 'px';
            panes[index].scrollLeft = position;
        });
    }
}

function syncHorizontalScroll() {
    updateScrollRanges();
    for (const fileDiff of patch.querySelectorAll('.d2h-files-diff')) {
        const [left, right] = fileDiff.querySelectorAll('.d2h-file-side-diff');
        if (!left || !right) continue;
        paneResizeObserver.observe(left);
        paneResizeObserver.observe(right);
        const mirrored = new WeakMap();
        for (const [source, target] of [[left, right], [right, left]]) {
            source.addEventListener('scroll', () => {
                const expected = mirrored.get(source);
                mirrored.delete(source);
                if (source.scrollLeft === expected || source.scrollLeft === target.scrollLeft) return;
                const previous = target.scrollLeft;
                target.scrollLeft = source.scrollLeft;
                if (target.scrollLeft !== previous) mirrored.set(target, target.scrollLeft);
            });
        }
    }
}

function message(parent, text) {
    const notice = document.createElement('div');
    notice.className = 'message';
    notice.textContent = text;
    parent.append(notice);
}

async function select(file, button, revision) {
    if (activeButton) activeButton.removeAttribute('aria-current');
    activeButton = button;
    button.setAttribute('aria-current', 'true');
    document.getElementById('selected').textContent = file.project + ' / ' + (file.previousPath ? file.previousPath + ' → ' : '') + file.path;
    modes.replaceChildren();
    const views = [];
    if (file.status !== '??' && file.status[0] !== ' ') views.push(['staged', 'Staged']);
    if (file.status[1] !== ' ') views.push(['working', file.status === '??' ? 'Untracked' : 'Working tree']);
    for (const [view, label] of views) {
        const tab = document.createElement('button');
        tab.textContent = label;
        tab.onclick = async () => {
            const version = ++requestVersion;
            for (const mode of modes.children) mode.setAttribute('aria-pressed', String(mode === tab));
            paneResizeObserver.disconnect();
            patch.replaceChildren();
            message(patch, 'Loading…');
            try {
                const response = await fetch('patch/' + revision + '/' + file.id + '/' + view);
                if (!response.ok) throw new Error(await response.text());
                const result = await response.json();
                if (version !== requestVersion) return;
                patch.replaceChildren();
                if (result.markup) {
                    patch.innerHTML = result.markup;
                    syncHorizontalScroll();
                } else message(patch, result.message);
                patch.scrollTop = 0;
            } catch (error) {
                if (version !== requestVersion) return;
                patch.replaceChildren();
                message(patch, error.message);
            }
        };
        modes.append(tab);
    }
    modes.firstElementChild.click();
}

async function load() {
    const response = await fetch('files');
    if (!response.ok) throw new Error('Could not load workspace changes.');
    const result = await response.json();
    document.getElementById('count').textContent = result.files.length + (result.files.length === 1 ? ' changed file' : ' changed files');
    const projects = new Map();
    for (const file of result.files) {
        if (!projects.has(file.project)) projects.set(file.project, new Map());
        const directories = projects.get(file.project);
        const separator = file.path.lastIndexOf('/') + 1;
        const directory = file.path.slice(0, separator);
        if (!directories.has(directory)) directories.set(directory, []);
        const button = document.createElement('button');
        const filename = document.createElement('span');
        filename.className = 'filename';
        filename.textContent = file.path.slice(separator);
        const badge = document.createElement('span');
        badge.className = 'badge';
        if (file.status === '??') {
            const marker = document.createElement('span');
            marker.className = 'added';
            marker.textContent = 'New';
            badge.append(marker);
        } else {
            for (const status of file.status) {
                const marker = document.createElement('span');
                marker.className = status === 'D' ? 'deleted' : status === 'A' ? 'added' : '';
                marker.textContent = status === 'A' ? 'New' : status;
                badge.append(marker);
            }
        }
        button.append(filename, badge);
        button.onclick = () => select(file, button, result.revision);
        directories.get(directory).push(button);
    }
    for (const [project, directories] of projects) {
        const group = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = project;
        group.open = true;
        group.append(summary);
        for (const directory of [...directories.keys()].sort()) {
            if (directory) {
                const label = document.createElement('div');
                label.className = 'directory-label';
                label.textContent = directory;
                group.append(label);
            }
            group.append(...directories.get(directory));
        }
        files.append(group);
    }
    for (const error of result.errors) message(files, error);
    const first = files.querySelector('button');
    if (first) first.click();
    else message(patch, result.errors.length ? 'No changes could be listed for the projects shown with errors.' : 'No workspace changes.');
}

load().catch(error => message(patch, error.message));
</script></body></html>`;
}