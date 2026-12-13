// Run with jsdom available on NODE_PATH; see docs/reference-catalog.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const ui = path.join(__dirname, '../src/gui/ui');

function setup() {
    // Do not execute the native application's scripts or contact the network.
    const dom = new JSDOM(fs.readFileSync(path.join(ui, 'index.html'), 'utf8'), { runScripts: 'outside-only' });
    const w = dom.window;
    w.switchTab = (name) => {
        assert.equal(name, 'catalog');
        w.document.getElementById('catalog-view').hidden = false;
    };
    w.eval(fs.readFileSync(path.join(ui, 'catalog-data.js'), 'utf8'));
    w.eval(fs.readFileSync(path.join(ui, 'catalog.js'), 'utf8'));
    const doc = w.document;
    return { dom, w, doc, rows: () => [...doc.querySelectorAll('.catalog-row')] };
}

test('initial counts, pagination and page boundaries', () => {
    const { dom, doc, rows } = setup();
    assert.equal(doc.getElementById('catalog-total').textContent, '589');
    assert.equal(doc.getElementById('catalog-new').textContent, '350');
    assert.equal(doc.getElementById('catalog-duplicates').textContent, '267');
    assert.equal(rows().length, 40);
    assert.equal(doc.getElementById('catalog-prev').disabled, true);
    const first = rows()[0].textContent;
    doc.getElementById('catalog-next').click();
    assert.notEqual(rows()[0].textContent, first);
    assert.equal(doc.getElementById('catalog-page').textContent, '2 / 15');
    for (let i = 0; i < 20; i++) doc.getElementById('catalog-next').click();
    assert.equal(rows().length, 29);
    assert.equal(doc.getElementById('catalog-next').disabled, true);
    dom.window.close();
});

test('case-insensitive search, type filter, baseline filter and empty state', () => {
    const { dom, w, doc, rows } = setup();
    const search = doc.getElementById('catalog-search');
    search.value = '  dfflagsimhumanoidfirstperson240hz  ';
    search.dispatchEvent(new w.Event('input'));
    assert.equal(rows().length, 1);
    assert.equal(rows()[0].querySelector('.catalog-name').textContent, 'DFFlagSimHumanoidFirstPerson240hz');
    doc.querySelector('[data-catalog-type="int"]').click();
    assert.equal(rows().length, 0);
    assert.ok(doc.querySelector('.catalog-empty'));
    assert.equal(doc.getElementById('catalog-next').disabled, true);
    assert.equal(doc.getElementById('catalog-page').textContent, '1 / 1');
    search.value = '';
    search.dispatchEvent(new w.Event('input'));
    assert.ok(rows().every((row) => row.querySelector('.catalog-type').textContent === 'int'));
    doc.querySelector('[data-catalog-type="all"]').click();
    const onlyNew = doc.getElementById('catalog-only-new');
    onlyNew.checked = true;
    onlyNew.dispatchEvent(new w.Event('change'));
    assert.equal(doc.getElementById('catalog-result-count').textContent, '350 of 589 names');
    assert.ok(rows().every((row) => row.querySelector('.catalog-origin').textContent === 'Additional'));
    dom.window.close();
});

test('keyboard shortcut opens library and focuses search', () => {
    const { dom, w, doc } = setup();
    const event = new w.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true });
    doc.dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    assert.equal(doc.getElementById('catalog-view').hidden, false);
    assert.equal(doc.activeElement.id, 'catalog-search');
    dom.window.close();
});

test('copy fallback reports success/failure and cleans up temporary input', async () => {
    const { dom, doc } = setup();
    let copied;
    const textareaCount = doc.querySelectorAll('textarea').length;
    doc.execCommand = (command) => {
        assert.equal(command, 'copy');
        copied = [...doc.querySelectorAll('textarea')].at(-1).value;
        return true;
    };
    doc.querySelector('.catalog-copy').click();
    assert.equal(copied, doc.querySelector('.catalog-name').textContent);
    assert.equal(doc.getElementById('catalog-feedback').textContent, 'Copied: ' + copied);
    assert.equal(doc.querySelectorAll('textarea').length, textareaCount);
    doc.execCommand = () => false;
    doc.querySelector('.catalog-copy').click();
    assert.match(doc.getElementById('catalog-feedback').textContent, /Could not copy/);
    assert.equal(doc.querySelectorAll('textarea').length, textareaCount);
    dom.window.close();
});

test('missing catalog produces a visible error', () => {
    const dom = new JSDOM(fs.readFileSync(path.join(ui, 'index.html'), 'utf8'), { runScripts: 'outside-only' });
    dom.window.eval(fs.readFileSync(path.join(ui, 'catalog.js'), 'utf8'));
    assert.match(dom.window.document.getElementById('catalog-list').textContent, /could not be loaded/);
    dom.window.close();
});

test('real tab switch opens catalog and returns to the editor without stale panels', () => {
    const { dom, w, doc } = setup();
    const html = fs.readFileSync(path.join(ui, 'index.html'), 'utf8');
    const start = html.indexOf('            function switchTab(tab) {');
    const end = html.indexOf('            // A5: pill sub-tabs.', start);
    assert.ok(start >= 0 && end > start);
    w.eval(`
        var currentTab = 'editor';
        var currentSettingsCat = 'app';
        function applySidebarForTab() {}
        function stopDumperWatch() {}
        function startDumperWatch() {}
        function showSettingsCat() {}
        function loadPresets() {}
        function clearPresetsPing() {}
        ${html.slice(start, end)}
    `);
    w.switchTab('catalog');
    assert.equal(doc.getElementById('catalog-view').hidden, false);
    assert.equal(doc.getElementById('editor-view').style.display, 'none');
    assert.equal(doc.querySelectorAll('.tab-btn.active').length, 1);
    assert.equal(doc.querySelector('.tab-btn.active').id, 'catalog-tab-btn');
    assert.equal(doc.getElementById('catalog-tab-btn').getAttribute('aria-current'), 'page');
    for (const tab of ['settings', 'presets', 'dumper', 'editor']) {
        w.switchTab(tab);
        assert.equal(doc.getElementById('catalog-view').hidden, true);
        assert.equal(doc.querySelectorAll('.tab-btn.active').length, 1);
    }
    assert.equal(doc.getElementById('editor-view').style.display, 'flex');
    dom.window.close();
});
