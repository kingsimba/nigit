export function diffPage(nonce: string, comparison = false): string {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>nigit diff</title><link rel="stylesheet" href="style.css">
<style nonce="${nonce}">
:root{color-scheme:light;--line:#dde2e5;--ink:#20282d;--muted:#5c6b73;--accent:#17685a;--surface:#f6f8fa}
*{box-sizing:border-box}body{margin:0;color:var(--ink);font:14px 'Segoe UI',system-ui,-apple-system,sans-serif;background:#fff}
header{height:44px;display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid var(--line);background:var(--surface)}
header strong{font-size:15px;letter-spacing:-.01em}#count,.message{color:var(--muted)}#count{font-size:12.5px}
main{display:grid;grid-template-columns:clamp(180px,var(--sidebar-width,24%),60%) 5px minmax(0,1fr);height:calc(100dvh - 44px)}
#sidebar-divider{cursor:col-resize;touch-action:none;background:linear-gradient(to right,transparent 2px,var(--line) 2px,var(--line) 3px,transparent 3px);margin-left:-2px;margin-right:-2px;z-index:1}
#sidebar-divider:hover,#sidebar-divider:focus-visible,#sidebar-divider.dragging{background:var(--accent)}
#sidebar-divider.dragging{user-select:none}
nav{overflow:auto;background:var(--surface);padding:6px 4px}
nav details + details{margin-top:8px}
nav summary{cursor:pointer;padding:4px 6px;border-radius:6px;color:var(--ink);background:#eaeff2;font-size:13px;font-weight:600;overflow-wrap:anywhere;user-select:none}
nav summary:hover{background:#e2e8ec}
.directory-label{margin:6px 0 2px;padding:2px 6px;color:var(--muted);font:600 11.5px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-wrap:anywhere}
button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:1px solid transparent;border-radius:6px}
.file-row{display:flex;align-items:center;gap:6px;margin-top:1px;padding-right:6px;border-radius:6px;cursor:pointer}
.file-row:hover{background:#eaeff2}
.file-row:has(.file-item[aria-current=true]){background:#dff0eb}
nav button.file-item{display:flex;text-align:left;align-items:center;flex:1;min-width:0;padding:4px 0 4px 10px;font-size:13px;line-height:1.4;border:0;background:transparent;overflow-wrap:anywhere}
button:hover{background:#eaeff2}button[aria-pressed=true]{background:#e1f1ec;color:var(--accent);border-color:#b8dcd0}
nav button.file-item:hover{background:transparent}
nav button.file-item[aria-current=true]{background:transparent;color:#114b41;font-weight:600}
nav .file-revert{display:none;flex-shrink:0;height:20px;padding:0 6px;font-size:11px;line-height:1;font-weight:500;border:1px solid #d0d7de;border-radius:4px;background:#fff;color:#cf222e}
.file-row:hover .file-revert,.file-row:focus-within .file-revert{display:inline-flex;align-items:center}
nav .file-revert:hover:not(:disabled){background:#ffebe9;border-color:#cf222e}
nav .file-revert:disabled{opacity:.5;cursor:default}
.badge{flex-shrink:0;display:inline-flex;align-items:center;gap:2px;color:var(--muted);white-space:pre;font:600 11.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.filename{min-width:0}
.badge .added,.file-row:has(.badge .added) .filename{color:#1a7f37}
.badge .modified{color:#9a6700}
.badge .deleted,.file-row:has(.badge .deleted) .filename{color:#cf222e}
article{min-width:0;display:flex;flex-direction:column;overflow:hidden}.toolbar{padding:8px 16px;min-height:44px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;background:#fff}
h1{font-size:14px;font-weight:600;margin:0;overflow-wrap:anywhere;min-width:0}
#modes{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.view-label{display:inline-flex;align-items:center;height:26px;font-size:12px;font-weight:600;color:var(--muted);background:#f1f4f6;border:1px solid var(--line);border-radius:999px;padding:0 10px}
.segmented{display:inline-flex;align-items:center;height:28px;background:#eef2f4;border:1px solid var(--line);border-radius:6px;padding:2px;gap:2px}
.segmented button{display:inline-flex;align-items:center;height:22px;padding:0 10px;font-size:13px;font-weight:500;color:var(--muted);border:0;border-radius:4px}
.segmented button:hover{color:var(--ink);background:rgba(255,255,255,.55)}
.segmented button[aria-pressed=true]{background:#fff;color:var(--ink);font-weight:600;border-color:transparent;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.mode-sep{width:1px;height:18px;background:var(--line)}
#modes>button{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;font-size:13px;font-weight:500;border:1px solid #cfd6da;border-radius:6px;background:#fff;color:var(--ink)}
#modes>button[hidden]{display:none}
#modes>button:not(:disabled):hover{background:#f4f7f8;border-color:#b8c2c8}
#modes>button.toggle{color:var(--muted);border-color:var(--line)}
#modes>button.toggle[aria-pressed=true]{background:#e6f3ef;color:var(--accent);border-color:#9ecfc2;font-weight:600}
#modes>button.toggle[aria-pressed=true]:not(:disabled):hover{background:#daede7;border-color:#88c2b3}
#modes>button.primary{background:var(--accent);color:#fff;border-color:transparent;background-clip:padding-box;font-weight:600}
#modes>button.primary:not(:disabled):hover{background:#125449}
#modes>button.primary:disabled{background:#fff;color:var(--ink);border-color:#cfd6da;font-weight:500}
#modes [role=status]{font-size:12px;color:#a52d37}
#patch{overflow:auto;min-height:0;flex:1}
.message{padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}.d2h-wrapper,.d2h-file-wrapper{margin:0;border:0}.d2h-file-header{display:none}.d2h-code-side-line{font-size:13px}
.d2h-file-side-diff{position:relative}
.editor-layout{height:100%;min-height:120px}
.d2h-light-color-scheme{--d2h-ins-bg-color:#eaf7ee;--d2h-ins-border-color:#cdebd6;--d2h-ins-highlight-bg-color:#bfe6cb;--d2h-ins-label-bg-color:#dcf2e3}
.d2h-ins:not(.d2h-change) .d2h-code-line-ctn{display:inline;background-color:var(--d2h-ins-highlight-bg-color)}
.d2h-code-line-ctn::selection,.d2h-code-line-ctn *::selection{background-color:#9bc7ff;color:#142c49}
#modes button:disabled{opacity:.5;cursor:default}
@media(max-width:650px){main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(90px,28%) minmax(0,1fr)}#sidebar-divider{display:none}nav{border-right:0;border-bottom:1px solid var(--line)}.d2h-file-side-diff{min-width:50%}}
</style></head><body>
<header><strong>nigit diff</strong><span id="count"></span></header>
<main><nav id="files" aria-label="Changed files"></nav><div id="sidebar-divider" role="separator" tabindex="0" aria-label="File list width" aria-controls="files" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25"></div><article><div class="toolbar"><h1 id="selected">Workspace changes</h1><div id="modes" aria-label="Diff view"></div></div><div id="patch" aria-live="polite"></div></article></main>
<script src="vs/loader.js"></script><script nonce="${nonce}">
const files = document.getElementById('files');
const divider = document.getElementById('sidebar-divider');
const splitLayout = divider.parentElement;
const sidebarMinWidth = 160;
const sidebarMaxWidth = () => splitLayout.clientWidth * 0.6;
const setSidebarWidth = width => {
    splitLayout.style.setProperty('--sidebar-width', Math.max(sidebarMinWidth, Math.min(width, sidebarMaxWidth())) + 'px');
};
new ResizeObserver(() => {
    if (!divider.clientWidth) return;
    divider.setAttribute('aria-valuemin', String(Math.round(sidebarMinWidth / splitLayout.clientWidth * 100)));
    divider.setAttribute('aria-valuemax', '60');
    divider.setAttribute('aria-valuenow', String(Math.round(files.clientWidth / splitLayout.clientWidth * 100)));
}).observe(files);
divider.addEventListener('pointerdown', event => {
    if (event.button !== 0 || divider.classList.contains('dragging')) return;
    const startX = event.clientX;
    const startWidth = files.getBoundingClientRect().width;
    divider.setPointerCapture(event.pointerId);
    divider.classList.add('dragging');
    const resize = move => {
        if (move.pointerId === event.pointerId) setSidebarWidth(startWidth + move.clientX - startX);
    };
    divider.addEventListener('pointermove', resize);
    divider.addEventListener('lostpointercapture', () => {
        divider.removeEventListener('pointermove', resize);
        divider.classList.remove('dragging');
    }, { once: true });
    event.preventDefault();
});
document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 's') return;
    const save = document.querySelector('button[data-save-edit]');
    if (!save) return;
    event.preventDefault();
    if (!event.repeat) save.click();
}, true);

divider.addEventListener('keydown', event => {
    const width = files.getBoundingClientRect().width;
    if (event.key === 'ArrowLeft') setSidebarWidth(width - 20);
    else if (event.key === 'ArrowRight') setSidebarWidth(width + 20);
    else if (event.key === 'Home') setSidebarWidth(sidebarMinWidth);
    else if (event.key === 'End') setSidebarWidth(sidebarMaxWidth());
    else return;
    event.preventDefault();
});
const modes = document.getElementById('modes');
const patch = document.getElementById('patch');
let activeButton, requestVersion = 0;
let editor, originalText, saving = false, editActionsUpdater;
let diffEditor, models = [], monacoReady;
const dirty = () => editor && editor.getValue() !== originalText;
function loadMonaco() {
    if (!monacoReady) monacoReady = new Promise((resolve, reject) => {
        window.MonacoEnvironment = { getWorkerUrl: () => new URL('vs/base/worker/workerMain.js', location.href).href };
        require.config({ paths: { vs: new URL('vs', location.href).href } });
        require(['vs/editor/editor.main'], () => {
            monaco.editor.defineTheme('nigit', { base: 'vs', inherit: true, rules: [], colors: {
                'diffEditor.insertedLineBackground': '#eaf7ee', 'diffEditor.removedLineBackground': '#fee8e9',
                'diffEditor.insertedTextBackground': '#bfe6cb', 'diffEditor.removedTextBackground': '#ffb6ba',
            }});
            resolve(monaco);
        }, reject);
    });
    return monacoReady;
}

function disposeDiffEditor() {
    if (diffEditor) diffEditor.dispose();
    diffEditor = undefined;
    for (const model of models) model.dispose();
    models = [];
    editor = undefined;
    editActionsUpdater = undefined;
}
let discardApproved = false;
window.addEventListener('nigit:request-close', event => {
    if (saving || (dirty() && !confirm('Discard unsaved changes?'))) {
        event.preventDefault();
        return;
    }
    discardApproved = true;
});
window.addEventListener('beforeunload', event => {
    if (discardApproved || !dirty()) return;
    event.preventDefault();
    event.returnValue = '';
});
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
    if (saving || (dirty() && !confirm('Discard unsaved changes?'))) return;
    editor = undefined;
    editActionsUpdater = undefined;
    if (activeButton) activeButton.removeAttribute('aria-current');
    activeButton = button;
    button.setAttribute('aria-current', 'true');
    document.getElementById('selected').textContent = file.project + ' / ' + (file.previousPath ? file.previousPath + ' → ' : '') + file.path;
    modes.replaceChildren();
    const views = [];
    if (file.status !== '??' && file.status[0] !== ' ') views.push(['staged', 'Staged']);
    if (file.status[1] !== ' ') views.push(['working', file.status === '??' ? 'Untracked' : 'Working tree']);
    let currentView, full = false;
    let renderedSource;
    const tabs = new Map();
    const fullButton = document.createElement('button');
    fullButton.className = 'toggle';
    fullButton.textContent = 'Full diff';
    const editUrl = 'edit/' + revision + '/' + file.id;
    const render = async view => {
            if (saving || (dirty() && !confirm('Discard unsaved changes?'))) return;
            const reusable = diffEditor && activeButton === button && view === currentView && renderedSource;
            if (!reusable) disposeDiffEditor();
            currentView = view;
            const version = ++requestVersion;
            for (const [key, mode] of tabs) mode.setAttribute('aria-pressed', String(key === view));
            fullButton.setAttribute('aria-pressed', String(full));
            modes.querySelectorAll('.edit-action').forEach(action => action.remove());
            editActionsUpdater = undefined;
            paneResizeObserver.disconnect();
            if (!reusable) {
                patch.replaceChildren();
                message(patch, 'Loading…');
            }
            try {
                let source;
                if (reusable) source = renderedSource;
                const response = source ? undefined : await fetch('patch/' + revision + '/' + file.id + '/' + view + (full ? '/full' : ''));
                if (response && !response.ok) throw new Error(await response.text());
                const result = response && await response.json();
                source = source || (result && result.source);
                const editing = view === 'working' && file.status[1] !== 'D' && Boolean(source?.version);
                const engine = source && await loadMonaco();
                if (version !== requestVersion) return;
                if (source && !reusable) {
                    const layout = document.createElement('div');
                    layout.className = 'editor-layout';
                    patch.replaceChildren(layout);
                    diffEditor = engine.editor.createDiffEditor(layout, {
                        theme: 'nigit', automaticLayout: true, renderSideBySide: true,
                        useInlineViewWhenSpaceIsLimited: false, enableSplitViewResizing: false,
                        renderOverviewRuler: true, minimap: { enabled: false }, renderIndicators: true,
                        renderLineHighlight: 'none', fontSize: 13, scrollBeyondLastLine: false,
                        ignoreTrimWhitespace: false, originalEditable: false, readOnly: true,
                    });
                    const path = '/' + file.path;
                    models = [
                        engine.editor.createModel(source.baseline, undefined, engine.Uri.from({ scheme: 'nigit', authority: 'baseline', path })),
                        engine.editor.createModel(source.text, undefined, engine.Uri.from({ scheme: 'nigit', authority: 'working', path })),
                    ];
                    diffEditor.setModel({ original: models[0], modified: models[1] });
                    diffEditor.getModifiedEditor().onDidChangeModelContent(() => editActionsUpdater?.());
                    renderedSource = source;
                }
                if (source) {
                    editor = diffEditor.getModifiedEditor();
                    if (!editing && editor.getValue() !== source.text) editor.setValue(source.text);
                    originalText = editor.getValue();
                    diffEditor.updateOptions({ readOnly: !editing, hideUnchangedRegions: { enabled: !full } });
                }
                if (editing) {
                    const save = document.createElement('button');
                    const revert = document.createElement('button');
                    const status = document.createElement('span');
                    status.setAttribute('role', 'status');
                    for (const action of [save, revert, status]) action.className = 'edit-action';
                    save.classList.add('primary');
                    save.dataset.saveEdit = '';
                    save.textContent = 'Save';
                    revert.textContent = 'Revert Edit';
                    const updateEditActions = () => {
                        const changed = Boolean(dirty());
                        save.disabled = saving || !changed;
                        revert.disabled = saving || !changed;
                    };
                    editActionsUpdater = updateEditActions;
                    updateEditActions();
                    revert.onclick = () => {
                        if (!dirty() || saving || !confirm('Discard unsaved changes?')) return;
                        editor.setValue(originalText);
                        status.textContent = '';
                        updateEditActions();
                        editor.focus();
                    };
                    save.onclick = async () => {
                        if (!dirty() || saving) return;
                        saving = true;
                        updateEditActions();
                        diffEditor.updateOptions({ readOnly: true });
                        status.textContent = '';
                        try {
                            const saved = await fetch(editUrl, {
                                method: 'POST', headers: {'Content-Type': 'application/json'},
                                body: JSON.stringify({text: editor.getValue(), version: source.version}),
                            });
                            if (!saved.ok) throw new Error(await saved.text());
                            originalText = editor.getValue();
                            location.reload();
                        } catch (error) {
                            status.textContent = error.message;
                        } finally {
                            saving = false;
                            updateEditActions();
                            diffEditor.updateOptions({ readOnly: false });
                        }
                    };
                    modes.append(save, revert, status);
                    editor.focus();
                } else if (!source && result.markup) {
                    patch.innerHTML = result.markup;
                    syncHorizontalScroll();
                } else if (!source) {
                    patch.replaceChildren();
                    message(patch, result.message);
                }
                patch.scrollTop = 0;
            } catch (error) {
                if (version !== requestVersion) return;
                patch.replaceChildren();
                message(patch, error.message);
            }
    };
    if (views.length === 1) {
        const label = document.createElement('span');
        label.className = 'view-label';
        label.textContent = views[0][1];
        modes.append(label);
    } else if (views.length > 1) {
        const switcher = document.createElement('div');
        switcher.className = 'segmented';
        for (const [view, label] of views) {
            const tab = document.createElement('button');
            tab.textContent = label;
            tab.onclick = () => render(view);
            tabs.set(view, tab);
            switcher.append(tab);
        }
        modes.append(switcher);
    }
    const separator = document.createElement('span');
    separator.className = 'mode-sep';
    separator.setAttribute('aria-hidden', 'true');
    fullButton.onclick = () => {
        full = !full;
        fullButton.setAttribute('aria-pressed', String(full));
        if (diffEditor) {
            diffEditor.updateOptions({ hideUnchangedRegions: { enabled: !full } });
        } else {
            render(currentView);
        }
    };
    modes.append(separator, fullButton);
    render(views[0][0]);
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
        const row = document.createElement('div');
        row.className = 'file-row';
        const button = document.createElement('button');
        button.className = 'file-item';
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
                if (status === ' ') continue;
                const marker = document.createElement('span');
                marker.className = status === 'D' ? 'deleted' : status === 'A' ? 'added' : status === 'M' ? 'modified' : '';
                marker.textContent = status === 'A' ? 'New' : status;
                badge.append(marker);
            }
        }
        button.append(filename);
        button.onclick = () => select(file, button, result.revision);
        row.append(button);
        const isNew = file.status === '??' || file.status[0] === 'A';
        const isDeleted = !isNew && (file.status[0] === 'D' || file.status[1] === 'D');
        const isModified = !isNew && !isDeleted && (file.status[0] === 'M' || file.status[1] === 'M');
        let revertButton;
        if (!${comparison} && (isNew || isDeleted || isModified)) {
            revertButton = document.createElement('button');
            revertButton.className = 'file-revert';
            revertButton.type = 'button';
            revertButton.textContent = 'Revert';
            const actionLabel = isNew ? 'Delete new file' : isDeleted ? 'Restore deleted file' : 'Revert changes';
            revertButton.title = actionLabel;
            revertButton.setAttribute('aria-label', actionLabel + ' ' + file.path);
            revertButton.onclick = async event => {
                event.stopPropagation();
                if (saving) return;
                if (activeButton !== button && dirty() && !confirm('Discard unsaved editor changes?')) return;
                const promptText = isNew
                    ? 'Delete new file "' + file.path + '"? This cannot be undone.'
                    : isDeleted
                        ? 'Restore deleted file "' + file.path + '"?'
                        : 'Discard changes to "' + file.path + '"? This cannot be undone.';
                if (!confirm(promptText)) return;
                revertButton.disabled = true;
                try {
                    const reverted = await fetch('revert/' + result.revision + '/' + file.id, { method: 'POST' });
                    if (!reverted.ok) throw new Error(await reverted.text());
                    editor = undefined;
                    originalText = undefined;
                    location.reload();
                } catch (error) {
                    alert(error.message);
                    revertButton.disabled = false;
                }
            };
            row.append(revertButton);
        }
        row.append(badge);
        row.onclick = event => {
            if (!button.contains(event.target) && !(revertButton && revertButton.contains(event.target))) {
                button.click();
            }
        };
        directories.get(directory).push(row);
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
    const first = files.querySelector('button.file-item');
    if (first) first.click();
    else message(patch, result.errors.length ? 'No changes could be listed for the projects shown with errors.' : ${comparison ? "'No differences.'" : "'No workspace changes.'"});
}

load().catch(error => message(patch, error.message));
</script></body></html>`;
}