export function graphPage(nonce: string): string {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>nigit graph</title>
<style nonce="${nonce}">
:root{color-scheme:light;--line:#dde2e5;--ink:#20282d;--muted:#5c6b73;--accent:#17685a;--surface:#f6f8fa;--hover:#f1f5f7;--selected:#dff0eb;--row-h:26px;--graph-col:40px;--max-w:1280px;--cols:var(--graph-col) minmax(0,1fr) 136px 120px 84px}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);background:var(--surface);font:13px/1.4 'Segoe UI',system-ui,-apple-system,sans-serif}
header{position:sticky;top:0;z-index:3;height:44px;background:var(--surface);border-bottom:1px solid var(--line)}
.header-inner{max-width:var(--max-w);height:100%;margin:0 auto;display:flex;align-items:center;gap:10px;padding:0 16px}
main{max-width:var(--max-w);margin:0 auto;background:#fff;min-height:calc(100dvh - 44px);border-left:1px solid var(--line);border-right:1px solid var(--line)}
@media(max-width:1280px){main{border-left:0;border-right:0}}
header strong{font-size:15px;letter-spacing:-.01em;white-space:nowrap}
select,button,a{font:inherit;color:inherit}
select{height:28px;padding:0 8px;border:1px solid #cfd6da;border-radius:6px;background:#fff;max-width:260px}
.header-spacer{flex:1}
#selection-hint{font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.header-button{display:inline-flex;align-items:center;height:28px;padding:0 10px;font-size:12.5px;font-weight:500;border:1px solid #cfd6da;border-radius:6px;background:#fff;cursor:pointer}
.header-button:hover:not(:disabled){background:#eef2f4}
.header-button:disabled{opacity:.6;cursor:default}
.header-button[hidden]{display:none}
#compare{display:inline-flex;align-items:center;height:28px;padding:0 12px;font-size:12.5px;font-weight:600;text-decoration:none;border-radius:6px;background:var(--accent);color:#fff;white-space:nowrap}
#compare:hover{background:#125449}
#compare[hidden]{display:none}
.grid-header{position:sticky;top:44px;z-index:2;display:grid;grid-template-columns:var(--cols);align-items:center;height:28px;background:var(--surface);border-bottom:1px solid var(--line);font-size:12px;font-weight:600;color:var(--muted);user-select:none}
.grid-header>span{padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-left:1px solid var(--line);height:100%;display:flex;align-items:center}
.grid-header>span:first-child{border-left:0;justify-content:center}
.grid-header>span:last-child{justify-content:flex-end;padding-right:12px}
#history{margin:0;padding:0;list-style:none}
.row{display:grid;grid-template-columns:var(--cols);align-items:center;width:100%;height:var(--row-h);padding:0;border:0;background:transparent;text-align:left;cursor:pointer}
.row:hover{background:var(--hover)}
.row[aria-pressed=true]{background:var(--selected);box-shadow:inset 3px 0 0 var(--accent)}
.row[aria-pressed=true]:hover{background:#d4ebe4}
.row:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.cell-graph{display:flex;align-items:center;height:100%;overflow:hidden}
.cell-graph svg{display:block;flex:none}
.cell-desc{display:flex;align-items:center;gap:5px;min-width:0;padding:0 8px;height:100%;overflow:hidden}
.refs{display:inline-flex;align-items:center;gap:4px;flex:none;max-width:55%;overflow:hidden}
.ref{display:inline-flex;align-items:center;gap:3px;height:18px;padding:0 6px;border-radius:4px;font-size:11.5px;font-weight:400;line-height:1;white-space:nowrap;border:1px solid transparent}
.ref svg{width:11px;height:11px;flex:none}
.ref-head{background:#dff0eb;color:#114b41;border-color:#9ecfc2;font-weight:700}
.ref-branch{background:#e0f2fe;color:#0369a1;border-color:#bae6fd}
.ref-remote{background:#f1f5f9;color:#475569;border-color:#cbd5e1}
.ref-tag{background:#fef3c7;color:#92400e;border-color:#fde68a}
.working-clean{flex:none;background:#e6f4ea;color:#17633a;border-color:#b9dcc5}
.ref-remotes{margin-left:2px;padding-left:5px;border-left:1px solid currentColor;font-weight:400;font-style:italic;opacity:.82}
.ref-head .ref-remotes{border-left-color:rgba(17,75,65,.3)}
.ref-branch .ref-remotes{border-left-color:rgba(3,105,161,.3)}
.subject{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;color:var(--ink)}
.row.merge .subject{color:#7a868d}
.row.working .subject{font-weight:600}
.subject code{font:12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#eef2f4;color:#20282d;padding:1px 4px;border-radius:3px}
.pick-badge{margin-left:auto;flex:none;height:17px;padding:0 6px;border-radius:999px;font-size:10.5px;font-weight:600;line-height:17px;background:var(--accent);color:#fff}
.cell-date,.cell-author,.cell-hash{padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:12.5px}
.cell-hash{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;text-align:right;padding-right:12px}
#status{margin:12px 16px;color:var(--muted);font-size:13px}
#more{margin:12px 16px 20px;height:30px;padding:0 14px;border:1px solid #cfd6da;border-radius:6px;background:#fff;cursor:pointer;font-weight:500}
#more:hover{background:var(--surface)}
#more[hidden]{display:none}
#context{position:fixed;z-index:10;margin:0;padding:4px;background:#fff;border:1px solid #cfd6da;border-radius:6px;box-shadow:0 6px 20px rgba(32,40,45,.16);min-width:170px}
#context a{display:block;padding:6px 10px;border-radius:4px;text-decoration:none;font-size:13px;font-weight:500}
#context a:hover{background:var(--selected);color:#114b41}
#branch-menu{position:fixed;z-index:11;padding:4px;background:#fff;border:1px solid #cfd6da;border-radius:6px;box-shadow:0 6px 20px rgba(32,40,45,.16)}
#branch-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 10px;cursor:pointer}
#branch-menu button:hover,#branch-menu button:focus-visible{background:var(--selected)}
#branch-dialog{max-width:min(420px,calc(100% - 24px));border:1px solid #cfd6da;border-radius:6px;color:var(--ink);background:var(--surface)}
#branch-dialog label{display:block;margin:8px 0;overflow-wrap:anywhere}
#branch-dialog p{margin-top:0;overflow-wrap:anywhere}
#branch-dialog button{margin:8px 6px 0 0}
#diff-dialog{width:calc(100% - 40px);max-width:none;height:calc(100dvh - 24px);padding:0;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);overflow:hidden}
#diff-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
#diff-dialog::backdrop{background:rgba(32,40,45,.55)}
#diff-dialog form{display:flex;justify-content:flex-end;padding:6px 10px;border-bottom:1px solid var(--line)}
#diff-dialog button{padding:4px 10px;border:1px solid var(--line);border-radius:4px;background:#fff;cursor:pointer}
#diff-dialog iframe{display:block;width:100%;height:100%;border:0;background:#fff}
.details-card{display:flex;align-items:stretch;background:#f8fafb;border-top:1px solid var(--line);border-bottom:1px solid #cfd6da}
.details-graph{width:var(--graph-col);flex:none;overflow:hidden;background:#fff}
.details-graph svg{display:block;width:100%;height:100%}
.details-body{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(240px,1fr) 32px;align-items:start}
.details-meta{padding:10px 14px;font-size:12.5px;line-height:1.55;min-width:0;border-right:1px solid var(--line)}
.details-kv{display:grid;grid-template-columns:78px minmax(0,1fr);gap:1px 8px}
.details-kv dt{font-weight:600;color:var(--ink)}
.details-kv dd{margin:0;color:var(--muted);word-break:break-all}
.details-kv a{color:#0969da;text-decoration:none;cursor:pointer}
.details-kv a:hover{text-decoration:underline}
.details-message{margin-top:10px;padding-top:10px;border-top:1px solid #e6ebee;white-space:pre-wrap;word-break:break-word;font-family:inherit;color:var(--ink)}
.details-files{padding:10px 14px;font-size:12.5px;min-width:0;max-height:280px;overflow:auto}
.details-files-header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.details-files-title{font-weight:600;color:var(--muted);font-size:12px}
.details-diff-link{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:4px;background:var(--accent);color:#fff;font-size:11.5px;font-weight:600;text-decoration:none;white-space:nowrap}
.details-diff-link:hover{background:#125449}
.file-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.file-entry{display:flex;align-items:center;gap:6px;min-width:0;line-height:1.45}
.file-status{flex:none;width:18px;text-align:center;font:600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;border-radius:3px;padding:1px 0}
.file-status-A,.file-status-U{background:#dafbe1;color:#1a7f37}
.file-status-M{background:#fff8c5;color:#9a6700}
.file-status-D{background:#ffebe9;color:#cf222e}
.file-path{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.file-dir{color:var(--muted)}
.file-name{color:var(--ink);font-weight:500}
.file-stat{flex:none;margin-left:auto;font:11.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--muted)}
.stat-add{color:#1a7f37}.stat-del{color:#cf222e}
.details-close{display:flex;align-items:center;justify-content:center;width:26px;height:26px;margin:6px 4px 0 0;border:0;border-radius:4px;background:transparent;color:var(--muted);font-size:16px;line-height:1;cursor:pointer}
.details-close:hover{background:#e2e8ec;color:var(--ink)}
.details-loading,.details-empty{color:var(--muted);font-size:12.5px;padding:10px 14px}
@media(max-width:860px){.details-body{grid-template-columns:minmax(0,1fr) 32px}.details-meta{border-right:0;border-bottom:1px solid var(--line)}.details-files{grid-column:1}}
@media(max-width:720px){:root{--cols:var(--graph-col) minmax(0,1fr) 76px}.grid-header>span:nth-child(3),.grid-header>span:nth-child(4),.cell-date,.cell-author{display:none}}
</style></head><body>
<header><div class="header-inner">
<strong>nigit graph</strong>
<select id="projects" aria-label="Project"></select>
<button id="fetch-project" class="header-button" type="button" disabled>Fetch</button>
<span class="header-spacer"></span>
<span id="selection-hint">Click a commit for details · Hold Ctrl + click 2 nodes to compare</span>
<button id="clear-selection" class="header-button" type="button" hidden>Clear</button>
<a id="compare" hidden>Open Diff</a>
</div></header>
<main>
<div class="grid-header" aria-hidden="true"><span>Graph</span><span>Description</span><span>Date</span><span>Author</span><span>Commit</span></div>
<ul id="history" aria-label="Commit graph"></ul>
<p id="status" role="status"></p>
<button id="more" type="button" hidden>Load older commits</button>
</main>
<div id="context" hidden><a>Open Diff</a></div>
<div id="branch-menu" hidden></div>
<dialog id="branch-dialog" aria-label="Branch operation"></dialog>
<dialog id="diff-dialog" aria-label="Diff view">
<form method="dialog"><button autofocus>Close Diff</button></form>
<iframe title="Diff view"></iframe>
</dialog>
<script nonce="${nonce}">
const projects = document.getElementById('projects');
const historyList = document.getElementById('history');
const status = document.getElementById('status');
const more = document.getElementById('more');
const compare = document.getElementById('compare');
const clearBtn = document.getElementById('clear-selection');
const fetchProject = document.getElementById('fetch-project');
const selectionHint = document.getElementById('selection-hint');
const context = document.getElementById('context');
const contextLink = context.querySelector('a');
const branchMenu = document.getElementById('branch-menu');
const branchDialog = document.getElementById('branch-dialog');
const diffDialog = document.getElementById('diff-dialog');
const diffFrame = diffDialog.querySelector('iframe');
function requestDiffClose(event) {
    event.preventDefault();
    if (diffFrame.contentWindow?.dispatchEvent(new Event('nigit:request-close', { cancelable: true })) !== false) {
        diffDialog.close();
    }
}
diffDialog.querySelector('form').addEventListener('submit', requestDiffClose);
diffDialog.addEventListener('cancel', requestDiffClose);
diffDialog.addEventListener('close', () => diffFrame.removeAttribute('src'));
let branchRefs = {};
let branchRemotes = [];
let branchBusy = false;
const selected = [];
let expandedNode = null;
let expandedCard = null;
let detailRequest = 0;
const detailCache = new Map();
let currentGraphWidth = 40;
let currentHead = '';
let limit = 200;
let request = 0;

const SVG_NS = 'http://www.w3.org/2000/svg';
const ROW_H = 26;
const LANE_W = 14;
const PAD_X = 12;
const COLORS = ['#007acc', '#c837ab', '#178556', '#d97706', '#7c3aed', '#0891b2', '#dc2626', '#4f46e5'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function orderedEndpoints() {
    return selected[0] === 'working' ? selected.slice().reverse() : selected.slice();
}

function nodeLabel(node) {
    return node === 'working' ? 'Working Copy' : node.slice(0, 8);
}

function prepareLink(link) {
    link.href = ['compare', projects.value, ...orderedEndpoints(), crypto.randomUUID(), ''].join('/');
}

function openDiff(event) {
    event.preventDefault();
    diffFrame.src = event.currentTarget.href;
    diffDialog.showModal();
}

function refreshSelection() {
    const endpoints = orderedEndpoints();
    for (const row of historyList.querySelectorAll('button.row')) {
        const node = row.dataset.node;
        const isSelected = selected.includes(node);
        row.setAttribute('aria-pressed', String(isSelected));
        const desc = row.querySelector('.cell-desc');
        const oldBadge = desc.querySelector('.pick-badge');
        if (oldBadge) oldBadge.remove();
        if (isSelected) {
            const badge = document.createElement('span');
            badge.className = 'pick-badge';
            if (selected.length === 2) {
                badge.textContent = endpoints[0] === node ? 'Left' : 'Right';
            } else {
                badge.textContent = '1st';
            }
            desc.append(badge);
        }
    }
    clearBtn.hidden = selected.length === 0;
    compare.hidden = selected.length !== 2;
    if (selected.length === 2) {
        prepareLink(compare);
        selectionHint.textContent = nodeLabel(endpoints[0]) + ' \u2192 ' + nodeLabel(endpoints[1]);
    } else if (selected.length === 1) {
        selectionHint.textContent = 'Selected ' + nodeLabel(selected[0]) + ' \u2014 hold Ctrl + click another to compare';
    } else {
        selectionHint.textContent = 'Click a commit for details \u00b7 Hold Ctrl + click 2 nodes to compare';
    }
}

function formatDate(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ' ' + hh + ':' + mm;
}

function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
}

function branchIcon() {
    const svg = svgEl('svg', { viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': 'true' });
    svg.append(svgEl('path', { d: 'M5 3.25a1.75 1.75 0 1 1-1.5 1.73v5.04a1.75 1.75 0 1 1-1.5 0V4.98A1.75 1.75 0 0 1 5 3.25Zm6.25 0a1.75 1.75 0 1 1-1.5 1.73v1.27a2.5 2.5 0 0 1-2.5 2.5H5.5v1.27a1.75 1.75 0 1 1-1.5 0V8.75h3.25a1 1 0 0 0 1-1V4.98a1.75 1.75 0 0 1 3-1.73Z' }));
    return svg;
}

function tagIcon() {
    const svg = svgEl('svg', { viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': 'true' });
    svg.append(svgEl('path', { d: 'M2.5 2.5A1.5 1.5 0 0 1 4 1h4.17a1.5 1.5 0 0 1 1.06.44l5.33 5.33a1.5 1.5 0 0 1 0 2.12l-4.67 4.67a1.5 1.5 0 0 1-2.12 0L2.44 8.23A1.5 1.5 0 0 1 2 7.17V4a1.5 1.5 0 0 1 .5-1.5Zm2 2.25a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z' }));
    return svg;
}

function legacyRenderRefs(refsText) {
    if (!refsText) return null;
    const tokens = refsText.split(', ').filter(Boolean);
    if (tokens.length === 0) return null;

    // parse refs into local branches, remotes, tags, and detached HEAD
    const items = [];
    const localByName = new Map();
    const slashTokens = [];
    for (const raw of tokens) {
        if (raw.startsWith('HEAD -> ')) {
            const item = { kind: 'branch', name: raw.slice(8), isHead: true, remotes: [] };
            items.push(item);
            localByName.set(item.name, item);
        } else if (raw === 'HEAD') {
            items.push({ kind: 'head', name: 'HEAD' });
        } else if (raw.startsWith('tag: ')) {
            items.push({ kind: 'tag', name: raw.slice(5) });
        } else if (raw.includes('/')) {
            const item = { kind: 'remote', name: raw, consumed: false };
            items.push(item);
            slashTokens.push(item);
        } else {
            const item = { kind: 'branch', name: raw, isHead: false, remotes: [] };
            items.push(item);
            localByName.set(raw, item);
        }
    }

    // promote slash-containing local branches when a matching remote/branch exists
    for (const candidate of slashTokens) {
        const suffix = '/' + candidate.name;
        const hasRemoteMatch = slashTokens.some(other => {
            if (other === candidate || !other.name.endsWith(suffix)) return false;
            const prefix = other.name.slice(0, other.name.length - suffix.length);
            return prefix.length > 0 && !prefix.includes('/');
        });
        if (hasRemoteMatch) {
            candidate.kind = 'branch';
            candidate.isHead = false;
            candidate.remotes = [];
            localByName.set(candidate.name, candidate);
        }
    }

    // combine matching remote refs into their local branch pill
    for (const remoteItem of slashTokens) {
        if (remoteItem.kind !== 'remote') continue;
        const slashIdx = remoteItem.name.indexOf('/');
        if (slashIdx <= 0) continue;
        const remote = remoteItem.name.slice(0, slashIdx);
        const branchName = remoteItem.name.slice(slashIdx + 1);
        const local = localByName.get(branchName);
        if (local) {
            local.remotes.push(remote);
            remoteItem.consumed = true;
        }
    }

    // render pills
    const wrap = document.createElement('span');
    wrap.className = 'refs';
    for (const item of items) {
        if (item.kind === 'remote' && item.consumed) continue;
        const pill = document.createElement('span');
        if (item.kind === 'branch') {
            pill.className = item.isHead ? 'ref ref-head' : 'ref ref-branch';
            pill.append(branchIcon(), document.createTextNode(item.name));
            if (item.remotes.length > 0) {
                const remotes = document.createElement('span');
                remotes.className = 'ref-remotes';
                remotes.textContent = item.remotes.join(', ');
                pill.append(remotes);
                pill.title = item.name + ' (' + item.remotes.map(r => r + '/' + item.name).join(', ') + ')';
            }
        } else if (item.kind === 'head') {
            pill.className = 'ref ref-head';
            pill.textContent = 'HEAD';
        } else if (item.kind === 'tag') {
            pill.className = 'ref ref-tag';
            pill.append(tagIcon(), document.createTextNode(item.name));
        } else {
            pill.className = 'ref ref-remote';
            pill.textContent = item.name;
        }
        wrap.append(pill);
    }
    return wrap;
}

function branchPrompt(message, choices, fields = []) {
    const form = document.createElement('form');
    form.method = 'dialog';
    const description = document.createElement('p');
    description.textContent = message;
    form.append(description, ...fields);
    for (const [value, text] of [['cancel', 'Cancel'], ...choices]) {
        const button = document.createElement('button');
        button.value = value;
        button.textContent = text;
        form.append(button);
    }
    branchDialog.replaceChildren(form);
    branchDialog.returnValue = 'cancel';
    branchDialog.showModal();
    return new Promise(resolve => branchDialog.addEventListener('close', () => resolve(branchDialog.returnValue), { once: true }));
}

function branchCheckbox(text) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    label.append(input, document.createTextNode(' ' + text));
    return { label, input };
}

async function branchOperation(work) {
    if (branchBusy) return;
    branchBusy = true;
    const project = projects.value;
    projects.disabled = true;
    fetchProject.disabled = true;
    const send = async (action, branch, remote, force) => {
        const expected = branchRefs['refs/remotes/' + remote + '/' + branch] || '';
        const response = await fetch('branch/' + project, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, branch, remote, force, expected }),
        });
        if (!response.ok) throw new Error(await response.text());
        detailCache.clear();
    };
    try {
        if (await work(send)) await load();
    } catch (error) {
        await load();
        await branchPrompt(error.message, []);
    } finally {
        projects.disabled = false;
        fetchProject.disabled = false;
        branchBusy = false;
    }
}

function renderRefs(refsText) {
    if (!refsText) return null;
    const tokens = refsText.split(', ');
    const locals = new Map();
    const remotes = [];
    const wrap = document.createElement('span');
    wrap.className = 'refs';
    for (const token of tokens) {
        const ref = token.startsWith('HEAD -> ') ? token.slice(8) : token;
        if (ref.startsWith('refs/heads/')) {
            locals.set(ref.slice(11), { current: ref !== token, remotes: [] });
        } else if (ref.startsWith('refs/remotes/')) {
            const name = ref.slice(13);
            const remote = branchRemotes.filter(candidate => name.startsWith(candidate + '/')).sort((first, second) => second.length - first.length)[0];
            const branch = remote ? name.slice(remote.length + 1) : '';
            if (branch && branch !== 'HEAD') remotes.push({ remote, branch });
            else wrap.append(...legacyRenderRefs(name).children);
        } else {
            wrap.append(...legacyRenderRefs(ref.replace('tag: refs/tags/', 'tag: ')).children);
        }
    }
    for (const entry of remotes) locals.get(entry.branch)?.remotes.push(entry.remote);
    for (const [branch, local] of locals) {
        const pill = makeBranchPill(branch, local.current ? 'ref-head' : 'ref-branch', true, local.current, local.remotes);
        for (const remote of local.remotes) {
            const hint = document.createElement('span');
            hint.className = 'ref-remotes';
            hint.textContent = remote;
            hint.title = remote + '/' + branch;
            hint.ondblclick = event => { event.stopPropagation(); switchRemote(branch, remote); };
            pill.append(hint);
        }
        wrap.prepend(pill);
    }
    for (const { remote, branch } of remotes) {
        if (!locals.has(branch)) wrap.append(makeBranchPill(branch, 'ref-remote', false, false, [remote]));
    }
    return wrap;
}

function switchRemote(branch, remote) {
    branchOperation(async send => {
        let action = 'track';
        if (branchRefs['refs/heads/' + branch]) {
            action = await branchPrompt('Local branch ' + branch + ' already exists. Replace it with ' + remote + '/' + branch + '?',
                [['switch', 'Switch to Local'], ['replace', 'Replace and Switch']]);
        }
        if (action === 'cancel') return false;
        await send(action, branch, remote);
        return true;
    });
}

function makeBranchPill(branch, style, local, current, remotes) {
    const pill = document.createElement('span');
    pill.className = 'ref ' + style;
    pill.dataset.branch = branch;
    pill.dataset.branchAction = '';
    if (local) pill.append(branchIcon());
    pill.append(document.createTextNode(local ? branch : remotes[0] + '/' + branch));
    pill.ondblclick = event => {
        event.stopPropagation();
        if (!local) switchRemote(branch, remotes[0]);
        else if (!current) branchOperation(async send => { await send('switch', branch); return true; });
    };
    pill.oncontextmenu = event => {
        event.preventDefault();
        event.stopPropagation();
        context.hidden = true;
        branchMenu.replaceChildren();
        const item = (text, work) => {
            const button = document.createElement('button');
            button.textContent = text;
            button.onclick = () => { branchMenu.hidden = true; branchOperation(work); };
            branchMenu.append(button);
        };
        if (local && branchRemotes.length) item('Push with Force-with-Lease', async send => {
            const label = document.createElement('label');
            const select = document.createElement('select');
            for (const remote of branchRemotes) select.add(new Option(remote, remote));
            if (remotes.length) select.value = remotes[0];
            label.append('Remote ', select);
            if (await branchPrompt('Push ' + branch + ' with force-with-lease?', [['push', 'Push']], [label]) !== 'push') return false;
            await send('push', branch, select.value);
            return true;
        });
        const canDelete = !current && ![...historyList.querySelectorAll('.ref-head[data-branch]')].some(ref => ref.dataset.branch === branch);
        if (local && canDelete) item('Delete Branch', async send => {
            const force = branchCheckbox('Force Delete');
            const remoteOptions = remotes.map(remote => ({ remote, ...branchCheckbox('Also delete ' + remote + '/' + branch) }));
            if (await branchPrompt('Delete local branch ' + branch + '?', [['delete', 'Yes, delete']], [force.label, ...remoteOptions.map(option => option.label)]) !== 'delete') return false;
            await send('delete-local', branch, undefined, force.input.checked);
            for (const option of remoteOptions) if (option.input.checked) await send('delete-remote', branch, option.remote);
            return true;
        });
        if (canDelete) for (const remote of remotes) item(remotes.length === 1 ? 'Delete Remote Branch' : 'Delete Remote Branch: ' + remote, async send => {
            if (await branchPrompt('Delete remote branch ' + remote + '/' + branch + '?', [['delete', 'Yes, delete']]) !== 'delete') return false;
            await send('delete-remote', branch, remote);
            return true;
        });
        branchMenu.hidden = !branchMenu.childElementCount;
        branchMenu.style.left = Math.max(0, Math.min(event.clientX, innerWidth - branchMenu.offsetWidth)) + 'px';
        branchMenu.style.top = Math.max(0, Math.min(event.clientY, innerHeight - branchMenu.offsetHeight)) + 'px';
        branchMenu.firstElementChild?.focus();
    };
    return pill;
}

document.addEventListener('click', event => { if (!branchMenu.contains(event.target)) branchMenu.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') branchMenu.hidden = true; });

function renderSubject(text) {
    const span = document.createElement('span');
    span.className = 'subject';
    const parts = text.split(/(\`[^\`]+\`)/g);
    for (const part of parts) {
        if (part.length > 2 && part.startsWith('\`') && part.endsWith('\`')) {
            const code = document.createElement('code');
            code.textContent = part.slice(1, -1);
            span.append(code);
        } else if (part) {
            span.append(document.createTextNode(part));
        }
    }
    return span;
}

function computeGraph(commits, head) {
    const positions = new Map(commits.map((commit, index) => [commit.hash, index]));
    const continuations = commits.map((commit, index) => commit.parents.filter(parent => !positions.has(parent) || positions.get(parent) > index));
    for (const [index, commit] of commits.entries()) {
        for (const parent of commit.parents) {
            const parentIndex = positions.get(parent);
            if (parentIndex < index) continuations[parentIndex].push(commit.hash);
        }
    }
    const lanes = positions.has(head) ? [{ hash: head, color: COLORS[0] }] : [];
    let colorSeq = lanes.length;
    let maxLanes = 1;
    const allocColor = () => COLORS[(colorSeq++) % COLORS.length];
    const findFree = () => {
        const idx = lanes.indexOf(null);
        return idx >= 0 ? idx : lanes.length;
    };

    const layouts = commits.map((commit, index) => {
        const nextHashes = continuations[index];
        const matching = [];
        for (let i = 0; i < lanes.length; i++) {
            if (lanes[i] && lanes[i].hash === commit.hash) matching.push(i);
        }

        let lane;
        let color;
        const incoming = [];

        if (matching.length === 0) {
            lane = findFree();
            color = allocColor();
            for (let i = 0; i < lanes.length; i++) {
                if (lanes[i]) incoming.push({ from: i, to: i, color: lanes[i].color });
            }
        } else {
            lane = matching[0];
            color = lanes[lane].color;
            const mergedSet = new Set(matching.slice(1));
            for (let i = 0; i < lanes.length; i++) {
                if (!lanes[i]) continue;
                if (mergedSet.has(i)) {
                    incoming.push({ from: i, to: lane, color: lanes[i].color });
                    lanes[i] = null;
                } else {
                    incoming.push({ from: i, to: i, color: lanes[i].color });
                }
            }
        }

        const outgoing = [];
        for (let i = 0; i < lanes.length; i++) {
            if (i !== lane && lanes[i]) outgoing.push({ from: i, to: i, color: lanes[i].color });
        }

        if (nextHashes.length === 0) {
            lanes[lane] = null;
        } else {
            lanes[lane] = { hash: nextHashes[0], color };
            outgoing.push({ from: lane, to: lane, color });

            for (let k = 1; k < nextHashes.length; k++) {
                const freeIdx = findFree();
                const parentColor = allocColor();
                lanes[freeIdx] = { hash: nextHashes[k], color: parentColor };
                outgoing.push({ from: lane, to: freeIdx, color: parentColor });
            }
        }

        while (lanes.length > 0 && lanes[lanes.length - 1] === null) lanes.pop();
        maxLanes = Math.max(maxLanes, lane + 1, lanes.length);
        return { lane, color, incoming, outgoing };
    });

    return { layouts, maxLanes };
}

function laneX(i) {
    return PAD_X + i * LANE_W + LANE_W / 2;
}

function buildGraphSvg(layout, width, options) {
    const svg = svgEl('svg', { width, height: ROW_H, viewBox: '0 0 ' + width + ' ' + ROW_H, 'aria-hidden': 'true' });
    const cy = ROW_H / 2;

    for (const seg of layout.incoming) {
        const x1 = laneX(seg.from);
        const x2 = laneX(seg.to);
        const d = x1 === x2
            ? 'M ' + x1 + ' 0 L ' + x2 + ' ' + cy
            : 'M ' + x1 + ' 0 C ' + x1 + ' ' + (cy * 0.55) + ', ' + x2 + ' ' + (cy * 0.45) + ', ' + x2 + ' ' + cy;
        svg.append(svgEl('path', { d, fill: 'none', stroke: seg.color, 'stroke-width': 1.8 }));
    }

    for (const seg of layout.outgoing) {
        const x1 = laneX(seg.from);
        const x2 = laneX(seg.to);
        const d = x1 === x2
            ? 'M ' + x1 + ' ' + cy + ' L ' + x2 + ' ' + ROW_H
            : 'M ' + x1 + ' ' + cy + ' C ' + x1 + ' ' + (cy + (ROW_H - cy) * 0.55) + ', ' + x2 + ' ' + (cy + (ROW_H - cy) * 0.45) + ', ' + x2 + ' ' + ROW_H;
        svg.append(svgEl('path', { d, fill: 'none', stroke: seg.color, 'stroke-width': 1.8 }));
    }

    const cx = laneX(layout.lane);
    if (options.isWorking) {
        svg.append(svgEl('circle', { cx, cy, r: 4, fill: '#fff', stroke: '#64748b', 'stroke-width': 1.8 }));
    } else if (options.isHead) {
        svg.append(svgEl('circle', { cx, cy, r: 5, fill: '#fff', stroke: layout.color, 'stroke-width': 2 }));
        svg.append(svgEl('circle', { cx, cy, r: 2.2, fill: layout.color }));
    } else {
        svg.append(svgEl('circle', { cx, cy, r: 3.6, fill: layout.color }));
    }
    return svg;
}

function collapseDetails() {
    if (expandedCard) {
        expandedCard.remove();
        expandedCard = null;
    }
    expandedNode = null;
}

function buildDetailGraphSvg(outgoing, width) {
    const svg = svgEl('svg', { viewBox: '0 0 ' + width + ' 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    const seen = new Set();
    for (const seg of outgoing) {
        if (seen.has(seg.to)) continue;
        seen.add(seg.to);
        const x = laneX(seg.to);
        svg.append(svgEl('line', { x1: x, y1: 0, x2: x, y2: 100, stroke: seg.color, 'stroke-width': 1.8, 'vector-effect': 'non-scaling-stroke' }));
    }
    return svg;
}

function renderFileList(files, diffBaseline, diffTarget) {
    const box = document.createElement('div');
    box.className = 'details-files';
    const header = document.createElement('div');
    header.className = 'details-files-header';
    const title = document.createElement('div');
    title.className = 'details-files-title';
    title.textContent = 'Changed files (' + files.length + ')';
    header.append(title);
    if (diffBaseline && diffTarget) {
        const diffLink = document.createElement('a');
        diffLink.className = 'details-diff-link';
        diffLink.textContent = 'Open Diff View';
        const setHref = () => {
            diffLink.href = ['compare', projects.value, diffBaseline, diffTarget, crypto.randomUUID(), ''].join('/');
        };
        setHref();
        diffLink.onclick = event => { setHref(); openDiff(event); };
        header.append(diffLink);
    }
    box.append(header);
    if (!files.length) {
        const empty = document.createElement('div');
        empty.className = 'details-empty';
        empty.style.padding = '0';
        empty.textContent = 'No changed files.';
        box.append(empty);
        return box;
    }
    const ul = document.createElement('ul');
    ul.className = 'file-list';
    for (const f of files) {
        const li = document.createElement('li');
        li.className = 'file-entry';
        const st = document.createElement('span');
        const code = (f.status || 'M').slice(0, 2);
        const cls = code === '??' ? 'U' : code[0];
        st.className = 'file-status file-status-' + (cls === 'A' || cls === 'D' || cls === 'U' ? cls : 'M');
        st.textContent = code;
        const slash = f.path.lastIndexOf('/');
        const pathWrap = document.createElement('span');
        pathWrap.className = 'file-path';
        pathWrap.title = f.path;
        if (slash >= 0) {
            const dir = document.createElement('span');
            dir.className = 'file-dir';
            dir.textContent = f.path.slice(0, slash + 1);
            pathWrap.append(dir);
        }
        const name = document.createElement('span');
        name.className = 'file-name';
        name.textContent = slash >= 0 ? f.path.slice(slash + 1) : f.path;
        pathWrap.append(name);
        li.append(st, pathWrap);
        if (f.additions !== undefined && f.deletions !== undefined) {
            const stat = document.createElement('span');
            stat.className = 'file-stat';
            if (f.additions === '-' && f.deletions === '-') {
                stat.textContent = 'bin';
            } else {
                const add = document.createElement('span');
                add.className = 'stat-add';
                add.textContent = '+' + f.additions;
                const del = document.createElement('span');
                del.className = 'stat-del';
                del.textContent = '-' + f.deletions;
                stat.append('(', add, ' | ', del, ')');
            }
            li.append(stat);
        }
        ul.append(li);
    }
    box.append(ul);
    return box;
}

function addKvRow(dl, label, valueEl) {
    const dt = document.createElement('dt');
    dt.textContent = label + ':';
    const dd = document.createElement('dd');
    if (typeof valueEl === 'string') dd.textContent = valueEl;
    else dd.append(valueEl);
    dl.append(dt, dd);
}

function populateDetailCard(body, data) {
    body.replaceChildren();
    const meta = document.createElement('div');
    meta.className = 'details-meta';
    if (data.working) {
        const msg = document.createElement('div');
        msg.className = 'details-message';
        msg.style.marginTop = '0';
        msg.style.paddingTop = '0';
        msg.style.borderTop = '0';
        msg.textContent = data.files.length ? 'Uncommitted changes in working tree.' : 'Working copy is clean.';
        meta.append(msg);
    } else {
        const dl = document.createElement('dl');
        dl.className = 'details-kv';
        addKvRow(dl, 'Commit', data.hash);
        if (data.parents && data.parents.length) {
            const pWrap = document.createDocumentFragment();
            data.parents.forEach((p, idx) => {
                if (idx > 0) pWrap.append(', ');
                const a = document.createElement('a');
                a.textContent = p;
                a.onclick = event => {
                    event.preventDefault();
                    const targetRow = historyList.querySelector('button.row[data-node="' + p + '"]');
                    if (targetRow) {
                        targetRow.scrollIntoView({ block: 'center', behavior: 'smooth' });
                        targetRow.click();
                    }
                };
                pWrap.append(a);
            });
            addKvRow(dl, 'Parents', pWrap);
        }
        addKvRow(dl, 'Author', data.authorName + (data.authorEmail ? ' <' + data.authorEmail + '>' : ''));
        addKvRow(dl, 'Committer', data.committerName + (data.committerEmail ? ' <' + data.committerEmail + '>' : ''));
        addKvRow(dl, 'Date', new Date(data.timestamp * 1000).toString());
        meta.append(dl);
        const msg = document.createElement('div');
        msg.className = 'details-message';
        msg.textContent = data.message || '';
        meta.append(msg);
    }
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'details-close';
    closeBtn.setAttribute('aria-label', 'Close details');
    closeBtn.textContent = '\u00d7';
    closeBtn.onclick = () => collapseDetails();
    let diffBaseline = '';
    let diffTarget = '';
    if (data.working) {
        if (currentHead && data.files && data.files.length) {
            diffBaseline = currentHead;
            diffTarget = 'working';
        }
    } else if (data.hash) {
        const emptyTree = data.hash.length === 64
            ? '6ef19b41225c5369f1c104d45d8d85efa9b057b53b14b4b9b939dd74decc5321'
            : '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
        diffBaseline = (data.parents && data.parents.length) ? data.parents[0] : emptyTree;
        diffTarget = data.hash;
    }
    body.append(meta, renderFileList(data.files || [], diffBaseline, diffTarget), closeBtn);
}

async function expandDetails(item, node, outgoing) {
    collapseDetails();
    expandedNode = node;
    const card = document.createElement('div');
    card.className = 'details-card';
    const graphCol = document.createElement('div');
    graphCol.className = 'details-graph';
    graphCol.append(buildDetailGraphSvg(outgoing, currentGraphWidth));
    const body = document.createElement('div');
    body.className = 'details-body';
    const loading = document.createElement('div');
    loading.className = 'details-loading';
    loading.textContent = 'Loading commit details...';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'details-close';
    closeBtn.setAttribute('aria-label', 'Close details');
    closeBtn.textContent = '\u00d7';
    closeBtn.onclick = () => collapseDetails();
    body.append(loading, document.createElement('div'), closeBtn);
    card.append(graphCol, body);
    item.append(card);
    expandedCard = card;

    const current = ++detailRequest;
    const cacheKey = projects.value + ':' + node;
    if (node !== 'working' && detailCache.has(cacheKey)) {
        populateDetailCard(body, detailCache.get(cacheKey));
        return;
    }
    try {
        const res = await fetch('commit/' + projects.value + '/' + node);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        if (current !== detailRequest || expandedNode !== node) return;
        if (node !== 'working') detailCache.set(cacheKey, data);
        populateDetailCard(body, data);
    } catch (error) {
        if (current === detailRequest && expandedNode === node) {
            loading.textContent = error.message;
        }
    }
}

function attachRowHandlers(item, row, node, outgoing) {
    row.onclick = event => {
        if (event.target.closest('[data-branch-action]')) return;
        if (event.ctrlKey || event.metaKey) {
            collapseDetails();
            const index = selected.indexOf(node);
            if (index >= 0) selected.splice(index, 1);
            else {
                if (selected.length === 2) selected.shift();
                selected.push(node);
            }
            refreshSelection();
            return;
        }
        const wasExpanded = expandedNode === node;
        selected.length = 0;
        selected.push(node);
        refreshSelection();
        if (wasExpanded) collapseDetails();
        else expandDetails(item, node, outgoing);
    };
    row.oncontextmenu = event => {
        if (selected.length !== 2 || !selected.includes(node)) return;
        event.preventDefault();
        prepareLink(contextLink);
        context.hidden = false;
        context.style.left = Math.max(0, Math.min(event.clientX, innerWidth - context.offsetWidth)) + 'px';
        context.style.top = Math.max(0, Math.min(event.clientY, innerHeight - context.offsetHeight)) + 'px';
        contextLink.focus({ preventScroll: true });
    };
}

function addRow(node, graphSvg, outgoing, refsText, subject, dateText, authorText, commitText, isMerge, workingClean = false) {
    const item = document.createElement('li');
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'row' + (node === 'working' ? ' working' : '') + (isMerge ? ' merge' : '');
    row.dataset.node = node;
    row.title = (refsText ? '(' + refsText + ') ' : '') + subject;

    const gCell = document.createElement('span');
    gCell.className = 'cell-graph';
    gCell.append(graphSvg);

    const dCell = document.createElement('span');
    dCell.className = 'cell-desc';
    const refsEl = renderRefs(refsText);
    if (refsEl) dCell.append(refsEl);
    dCell.append(renderSubject(subject));
    if (workingClean) {
        const badge = document.createElement('span');
        badge.className = 'ref working-clean';
        badge.textContent = '\u2713 Clean';
        dCell.append(badge);
    }

    const dateCell = document.createElement('span');
    dateCell.className = 'cell-date';
    dateCell.textContent = dateText;

    const authorCell = document.createElement('span');
    authorCell.className = 'cell-author';
    authorCell.textContent = authorText;

    const hashCell = document.createElement('span');
    hashCell.className = 'cell-hash';
    hashCell.textContent = commitText;

    row.append(gCell, dCell, dateCell, authorCell, hashCell);
    attachRowHandlers(item, row, node, outgoing);
    item.append(row);
    historyList.append(item);
}

function renderWorkingCopy(graphWidth, headLane, hasHead, workingClean = false) {
    const layout = {
        lane: headLane,
        color: '#64748b',
        incoming: [],
        outgoing: hasHead ? [{ from: headLane, to: headLane, color: COLORS[0] }] : [],
    };
    const svg = buildGraphSvg(layout, graphWidth, { isWorking: true });
    addRow('working', svg, layout.outgoing, '', 'Working Copy', '', '*', '*', false, workingClean);
}

async function load() {
    const current = ++request;
    context.hidden = true;
    branchMenu.hidden = true;
    more.hidden = true;
    status.textContent = 'Loading history...';
    try {
        const response = await fetch('history/' + projects.value + '/' + limit);
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        if (current !== request) return;

        const commits = data.commits || [];
        branchRefs = data.refs;
        branchRemotes = data.remotes;
        const head = data.head || '';
        currentHead = head;
        const { layouts, maxLanes } = computeGraph(commits, head);
        const graphWidth = Math.max(40, maxLanes * LANE_W + PAD_X * 2);
        currentGraphWidth = graphWidth;
        document.documentElement.style.setProperty('--graph-col', graphWidth + 'px');

        const headIndex = head ? commits.findIndex(c => c.hash === head) : -1;
        const headLane = headIndex >= 0 ? layouts[headIndex].lane : 0;

        collapseDetails();
        historyList.replaceChildren();
        renderWorkingCopy(graphWidth, headLane, headIndex >= 0, data.workingClean === true);

        for (let i = 0; i < commits.length; i++) {
            const c = commits[i];
            const isHead = c.hash === head;
            const svg = buildGraphSvg(layouts[i], graphWidth, { isHead });
            addRow(c.hash, svg, layouts[i].outgoing, c.refs, c.subject, formatDate(c.timestamp), c.author, c.hash.slice(0, 8), c.parents.length > 1);
        }

        refreshSelection();
        status.textContent = commits.length ? '' : 'No commits yet.';
        more.hidden = limit >= 5000 || commits.length < limit;
    } catch (error) {
        if (current === request) status.textContent = error.message;
    }
}

projects.onchange = () => {
    selected.length = 0;
    collapseDetails();
    compare.hidden = true;
    limit = 200;
    currentGraphWidth = 40;
    currentHead = '';
    document.documentElement.style.setProperty('--graph-col', '40px');
    historyList.replaceChildren();
    renderWorkingCopy(40, 0, false);
    refreshSelection();
    window.scrollTo(0, 0);
    load();
};
clearBtn.onclick = () => { selected.length = 0; collapseDetails(); refreshSelection(); };
fetchProject.onclick = () => branchOperation(async send => {
    fetchProject.textContent = 'Fetching...';
    try {
        await send('fetch');
        return true;
    } finally {
        fetchProject.textContent = 'Fetch';
    }
});
more.onclick = () => { limit = Math.min(5000, limit + 200); load(); };
compare.onclick = event => { prepareLink(compare); openDiff(event); };
contextLink.onclick = event => { context.hidden = true; prepareLink(contextLink); openDiff(event); };
document.addEventListener('click', event => { if (!context.contains(event.target)) context.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') context.hidden = true; });
fetch('projects').then(response => {
    if (!response.ok) throw new Error('Could not load projects.');
    return response.json();
}).then(names => {
    for (const [index, name] of names.entries()) projects.add(new Option(name, index));
    if (names.length) {
        fetchProject.disabled = false;
        projects.onchange();
    }
    else status.textContent = 'No Git projects found.';
}).catch(error => { status.textContent = error.message; });
</script></body></html>`;
}