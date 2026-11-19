const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

process.env.BABEL_DISABLE_CACHE = '1';
const legacyTest = createRequire(require.resolve('atool-test-mocha/package.json'));
const dom = legacyTest('jsdom').jsdom('<!doctype html><div id="test"></div>', {
    url: 'http://localhost:8000/',
    features: { FetchExternalResources: false, ProcessExternalResources: false },
});
const browser = dom.defaultView;
browser.Date = Date;
browser.performance = require('perf_hooks').performance;
browser.requestAnimationFrame = callback => setTimeout(callback, 0);
browser.cancelAnimationFrame = clearTimeout;
browser.matchMedia = media => ({ media, matches: false, addListener() {}, removeListener() {} });
browser.HTMLElement.prototype.getBoundingClientRect = () => ({
    top: 16, bottom: 64, left: 16, right: 240, width: 224, height: 48,
});
Object.assign(global, {
    window: browser, document: dom, navigator: browser.navigator,
    Node: browser.Node, HTMLElement: browser.HTMLElement,
    getComputedStyle: browser.getComputedStyle.bind(browser),
    regeneratorRuntime: require('babel-runtime/regenerator'),
});

legacyTest('babel-register')({
    babelrc: false,
    cache: false,
    extensions: ['.js', '.jsx'],
    presets: ['es2015', 'react', 'stage-0'],
    ignore: /node_modules/,
});
require.extensions['.css'] = () => {};

const headerPath = require.resolve('../src/Home/Header.jsx');
require.cache[headerPath] = { id: headerPath, filename: headerPath, loaded: true, exports: () => null };
const messages = [];
const emailPath = require.resolve('emailjs-com');
require.cache[emailPath] = {
    id: emailPath,
    filename: emailPath,
    loaded: true,
    exports: {
        sendForm: (_service, _template, form) =>
            new Promise((resolve, reject) => messages.push({ form, resolve, reject })),
    },
};

const React = require('react');
const ReactDOM = require('react-dom');
const { act, Simulate } = require('react-dom/test-utils');
const { MemoryRouter } = require('react-router-dom');
const root = dom.getElementById('test');

function mount(Component, route, props = {}) {
    act(() => { ReactDOM.unmountComponentAtNode(root); });
    act(() => {
        ReactDOM.render(
            React.createElement(MemoryRouter, { initialEntries: [route] }, React.createElement(Component, props)),
            root
        );
    });
}

function selectedFrame() {
    const frames = root.querySelectorAll('iframe');
    assert(frames.length <= 1, 'More than one calculator frame mounted');
    return frames[0] || null;
}

function calculatorChecks() {
    const ModelPage = require('../src/Model/ModelPage.jsx').default;
    mount(ModelPage, '/model');
    const buttons = [...root.querySelectorAll('.model-options button')];
    const modelCases = [['SV', 'centilebrain-app'], ['CT', 'centilebrain-applications'], ['SA', 'centilebrain-app']];
    assert.equal(buttons.length, 3);
    for (let round = 0; round < 50; round++) {
        for (const [index, [measure, host]] of modelCases.entries()) {
            act(() => Simulate.click(buttons[index]));
            for (const sex of ['male', 'female']) {
                const selected = root.querySelector('input[name="' + sex + '"]');
                act(() => Simulate.change(selected, { target: { checked: true } }));
                const frame = selectedFrame();
                assert.equal(frame.getAttribute('src'), 'https://' + host + '.shinyapps.io/' + measure + '-' + sex.toUpperCase() + '/');
                assert.equal(root.querySelectorAll('input:checked').length, 1);
                assert(selected.checked);
                act(() => Simulate.change(selected, { target: { checked: false } }));
                assert.equal(selectedFrame(), frame, 'Reselecting the active sex reloaded the calculator');
                assert.equal(buttons[index].getAttribute('aria-pressed'), 'true');
            }
        }
    }

    const frame = selectedFrame();
    const link = root.querySelector('.tool-frame-tools a');
    assert.equal(frame.getAttribute('loading'), 'eager');
    assert.equal(link.getAttribute('href'), frame.getAttribute('src'));
    act(() => Simulate.load(frame));
    assert.equal(root.querySelector('.tool-frame-status'), null);
    assert.equal(root.querySelector('.tool-frame-tools a'), link);
    act(() => Simulate.click(buttons[2]));
    assert.equal(selectedFrame(), frame, 'Reselecting the active measure reloaded the calculator');
    console.log('PASS 750 measure and sex interactions, including 300 active reselections');
}

function loadingChecks() {
    const ToolCalculator = require('../src/ToolCalculator.jsx').default;
    const originalSetTimeout = global.setTimeout;
    const originalClearTimeout = global.clearTimeout;
    const pending = new Map();
    global.setTimeout = (callback, delay, ...args) => {
        if (delay !== 8000) return originalSetTimeout(callback, delay, ...args);
        const timer = {};
        pending.set(timer, callback);
        return timer;
    };
    global.clearTimeout = timer => {
        if (!pending.delete(timer)) originalClearTimeout(timer);
    };
    try {
        const url = 'https://brainage.shinyapps.io/female/';
        mount(ToolCalculator, '/', { title: 'Test calculator', url, preconnect: 'https://brainage.shinyapps.io' });
        const originalFrame = selectedFrame();
        const actions = root.querySelector('.tool-frame-tools');
        assert.equal(pending.size, 1);
        assert.equal(root.querySelector('[role="status"]').textContent, 'Opening calculator…');
        act(() => [...pending.values()][0]());
        assert.match(root.querySelector('[role="status"]').textContent, /taking longer/);
        act(() => Simulate.click(root.querySelector('.tool-frame-status button')));
        assert.notEqual(selectedFrame(), originalFrame);
        assert.equal(selectedFrame().getAttribute('src'), url);
        assert.equal(root.querySelector('.tool-frame-tools'), actions);
        act(() => Simulate.load(selectedFrame()));
        assert.equal(pending.size, 0);
        assert.equal(root.querySelector('.tool-frame-status'), null);
        mount(ToolCalculator, '/', { title: 'Test calculator', url, preconnect: 'https://brainage.shinyapps.io' });
        assert.equal(dom.querySelectorAll('head link[rel="preconnect"][href="https://brainage.shinyapps.io"]').length, 1);
        assert.equal(pending.size, 1);
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(pending.size, 0);
        console.log('PASS eager loading, slow-load retry, fixed action row and timer cleanup');
    } finally {
        global.setTimeout = originalSetTimeout;
        global.clearTimeout = originalClearTimeout;
    }
}

function selectValue(index, value) {
    const button = root.querySelectorAll('[aria-haspopup="listbox"]')[index];
    act(() => Simulate.mouseDown(button, { button: 0 }));
    const option = dom.querySelector('[role="option"][data-value="' + value + '"]');
    assert(option, 'Missing choice ' + value);
    act(() => Simulate.click(option));
}

function brainAgeChecks() {
    const Developmental = require('../src/BrainAge/BrainAgeModel.jsx').default;
    const Global = require('../src/BrainAge/BrainAgeModel2.jsx').default;
    const Network = require('../src/BrainAge/BrainAgeModel3.jsx').default;
    for (const sex of ['female', 'male']) {
        mount(Developmental, '/brainAge_developmental');
        assert.equal(selectedFrame(), null);
        selectValue(0, sex);
        assert.equal(selectedFrame().getAttribute('src'), 'https://brainage.shinyapps.io/' + sex + '/');
        for (const age of ['1234', '56789']) {
            mount(Global, '/brainAge_global');
            selectValue(1, age);
            assert.equal(selectedFrame(), null);
            selectValue(0, sex);
            assert.equal(selectedFrame().getAttribute('src'), 'https://cb-brainage.shinyapps.io/brainAGE-' + sex + '-' + age + '/');
        }
        for (const age of ['young', 'old']) {
            mount(Network, '/brainAge_network');
            selectValue(0, sex);
            assert.equal(selectedFrame(), null);
            selectValue(1, age);
            assert.equal(selectedFrame().getAttribute('src'), 'https://cb-network-brainage.shinyapps.io/' + sex + '_' + age + '/');
        }
    }
    console.log('PASS all 10 BrainAGE configurations and incomplete selections');
}

function curveChecks() {
    const { getCurveUrls } = require('../src/Explore/Graphs.jsx');
    const { extractPlot } = require('../scripts/prepare-curves');
    const labels = ['thalamus', 'caudate', 'putamen', 'pallidum', 'hippocampus', 'amygdala', 'nucleusaccumbens'];
    const source = path.resolve(__dirname, '../src/Explore/data');
    const matched = new Set();
    for (const [measure, folder] of [['volumes', 'sv'], ['thickness', 'ct'], ['area', 'ca']]) {
        const volume = measure === 'volumes';
        const count = volume ? labels.length : 34;
        for (const gender of ['female', 'male']) {
            for (let region = 1; region <= count; region++) {
                for (const MFPCurve of [false, true]) {
                    const selection = { gender, morphometric: measure, MFPCurve,
                        [volume ? 'value' : measure]: volume ? labels[region - 1] : String(region) };
                    const numbers = volume ? [region * 2 - 1, region * 2] : [region, region + count];
                    const expected = numbers.map(number => folder + '/' + gender + (MFPCurve ? 'MFP' : 'Centile') + '/' + number);
                    const actual = getCurveUrls(selection);
                    assert.deepEqual(actual, expected.map(file => MFPCurve ? './curves/' + file + '.png'
                        : './curves/index.html?curve=' + encodeURIComponent(file + '.json.gz')));
                    for (const asset of expected) {
                        const file = asset + (MFPCurve ? '.png' : '.html');
                        assert(fs.existsSync(path.join(source, file)), file);
                        matched.add(file);
                    }
                }
            }
        }
    }
    assert.equal(matched.size, 600);
    assert.deepEqual(getCurveUrls({ gender: 'female', morphometric: 'constructor', area: '1' }), []);
    assert.deepEqual(getCurveUrls({ gender: 'male', morphometric: 'thickness', thickness: '35' }), []);
    assert.deepEqual(getCurveUrls({ gender: 'male', morphometric: 'volumes', value: 'unknown' }), []);
    for (const filename of ['sv/femaleCentile/1.html', 'ct/femaleCentile/68.html', 'ca/maleCentile/68.html']) {
        const plot = extractPlot(fs.readFileSync(path.join(source, filename), 'utf8'), filename);
        assert.equal(plot.data.length, 9);
        assert(plot.data.every(curve => curve.x.length > 0 && curve.x.length === curve.y.length));
        assert(plot.layout.xaxis && plot.layout.yaxis);
    }
    assert.throws(() => extractPlot('<body></body>', 'missing.html'), /Missing plot metadata/);
    console.log('PASS 300 plot configurations, all 600 source assets and malformed chart handling');
}

async function contactChecks() {
    const Contact = require('../src/Contact/ContactPage.jsx').default;
    mount(Contact, '/contact');
    const form = root.querySelector('form');
    const fields = form.elements;
    fields.firstName.value = 'Test';
    fields.lastName.value = 'Visitor';
    fields.message.value = 'Synthetic contact message';
    fields.email.value = 'invalid';
    act(() => Simulate.click(form.querySelector('a[href="#/privacy"]')));
    assert.equal(fields.terms.checked, false, 'Opening the privacy notice granted consent');
    const agree = [...dom.querySelectorAll('[role="dialog"] button')]
        .find(button => button.textContent.trim() === 'I Agree');
    assert(agree, 'Privacy notice is missing the consent action');
    act(() => Simulate.click(agree));
    assert.equal(fields.terms.checked, true, 'Explicit consent did not select the checkbox');
    act(() => Simulate.submit(form));
    assert.equal(messages.length, 0);
    assert.match(root.textContent, /Please enter a valid email address/);

    fields.email.value = 'test@example.invalid';
    assert.equal(fields.terms.checked, true, 'Consent did not stay selected after validation');
    assert.equal(fields.message.value, 'Synthetic contact message', 'Message was cleared by validation');
    act(() => Simulate.submit(form));
    act(() => Simulate.submit(form));
    assert.equal(messages.length, 1, 'Expected one submission. ' + root.querySelector('[role="alert"]').textContent);
    assert.equal(form.querySelector('button[type="submit"]').disabled, true);
    await act(async () => { messages[0].reject(new Error('Simulated delivery failure')); });
    assert.equal(fields.message.value, 'Synthetic contact message');
    assert.equal(fields.terms.checked, true);
    assert.match(root.textContent, /Failed to send email/);
    act(() => Simulate.submit(form));
    assert.equal(messages.length, 2);
    await act(async () => { messages[1].resolve(); });
    assert.match(root.textContent, /Email sent successfully/);
    assert.equal(fields.message.value, '');
    assert.equal(fields.terms.checked, false);
    assert.equal(form.querySelector('button[type="submit"]').disabled, false);
    console.log('PASS malformed email, duplicate submit, failed delivery retention, and successful reset');
}

async function run() {
    try {
        calculatorChecks();
        loadingChecks();
        brainAgeChecks();
        curveChecks();
        await contactChecks();
    } finally {
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        browser.close();
    }
}

run().then(() => process.exit(0), error => {
    console.error(error);
    process.exit(1);
});
