// Isolated UI checks: no native bridge, native DLLs, or network access required.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const ui = path.join(__dirname, '../src/gui/ui');
const html = fs.readFileSync(path.join(ui, 'index.html'), 'utf8');

function setup() {
    const dom = new JSDOM(html, { runScripts: 'outside-only' });
    const { window: w } = dom;
    const start = html.indexOf('            function setUITheme(theme, save = true) {');
    const end = html.indexOf('            // === Tab Switching ===', start);
    assert.ok(start > 0 && end > start);
    w.saved = [];
    w.errors = [];
    w.console.error = (...args) => w.errors.push(args);
    w.eval(`
        var currentTheme = 'legion';
        function toggleMatrixAnim() {}
        function toggleAuroraAnim() {}
        function toggleNekoAnim() {}
        function togglePetalAnim() {}
        function applyPetalsState() {}
        function toggleTheme(light) { document.body.classList.toggle('light-theme', light); }
        function saveLayout() { window.saved.push('layout'); }
        window.pywebview = {api: {set_ui_theme: value => window.saved.push(value)}};
        ${html.slice(start, end)}
    `);
    return { dom, w, doc: w.document };
}

test('all inline scripts have valid JavaScript syntax', () => {
    const dom = new JSDOM(html, { runScripts: 'outside-only' });
    for (const script of dom.window.document.querySelectorAll('script:not([src])')) {
        new vm.Script(script.textContent);
    }
    dom.window.close();
});

test('new themes select exactly one skin and sync cards and selector', () => {
    const { dom, w, doc } = setup();
    for (const theme of ['legion', 'ember', 'frost', 'legion']) {
        w.setUITheme(theme, false);
        assert.deepEqual([...doc.body.classList].filter((c) => c.startsWith('theme-')), ['theme-' + theme]);
        assert.equal(doc.getElementById('settings-ui-theme').value, theme);
        assert.equal(doc.querySelectorAll('[data-legion-theme][aria-pressed="true"]').length, 1);
        assert.equal(doc.querySelector('[data-legion-theme][aria-pressed="true"]').dataset.legionTheme, theme);
        assert.equal(doc.getElementById('light-mode-row').style.display, 'none');
    }
    assert.equal(w.saved.length, 0);
    assert.equal(w.errors.length, 0);
    dom.window.close();
});

test('saved classic themes and aliases remain usable without class leakage', () => {
    const { dom, w, doc } = setup();
    for (const option of doc.getElementById('settings-ui-theme').options) {
        w.setUITheme('ember', false);
        w.setUITheme(option.value, false);
        const classes = [...doc.body.classList].filter((c) => c.startsWith('theme-'));
        assert.deepEqual(classes, option.value === 'premium' ? [] : ['theme-' + option.value]);
    }
    w.setUITheme('prism', false);
    assert.ok(doc.body.classList.contains('theme-neko'));
    w.setUITheme('pitch', false);
    assert.ok(doc.body.classList.contains('theme-bw'));
    assert.equal(doc.getElementById('light-mode-row').style.display, 'flex');
    assert.equal(doc.querySelectorAll('[data-legion-theme][aria-pressed="true"]').length, 0);
    assert.equal(w.errors.length, 0);
    dom.window.close();
});

test('selection persists only on request and invalid IDs fall back to Legion', () => {
    const { dom, w, doc } = setup();
    doc.body.classList.add('light-theme');
    w.setUITheme('ember');
    assert.equal(doc.body.classList.contains('light-theme'), false);
    assert.equal(w.saved.join(','), 'layout,ember');
    w.saved.length = 0;
    w.setUITheme('not-a-theme', false);
    assert.ok(doc.body.classList.contains('theme-legion'));
    assert.equal(doc.getElementById('settings-ui-theme').value, 'legion');
    assert.equal(w.saved.length, 0);
    assert.equal(w.errors.length, 0);
    dom.window.close();
});

test('legion fallback is painted even when local storage cannot be read', () => {
    const { dom, doc } = setup();
    const bootstrap = [...doc.querySelectorAll('script:not([src])')][0];
    dom.window.eval(bootstrap.textContent);
    assert.ok(doc.body.classList.contains('theme-legion'));
    dom.window.close();
});
