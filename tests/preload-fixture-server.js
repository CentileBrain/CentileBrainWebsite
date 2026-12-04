/* Local-only browser verification. Never deploy this server or its mock forms. */
const express = require('express');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PRELOAD_FIXTURE_PORT || 8123);
const mode = process.env.PRELOAD_FIXTURE_MODE || 'healthy';
const base = 'http://localhost:' + port;
const dist = path.resolve(__dirname, '../dist');
const mainBundle = process.env.PRELOAD_FIXTURE_BUNDLE || path.join(dist, 'index.js');
const app = express();
const origins = {
    'https://centilebrain-app.shinyapps.io': 'normative',
    'https://centilebrain-applications.shinyapps.io': 'thickness',
    'https://brainage.shinyapps.io': 'developmental',
    'https://cb-brainage.shinyapps.io': 'global',
    'https://cb-network-brainage.shinyapps.io': 'network',
};
const valid = [
    'normative/SV-FEMALE', 'normative/SV-MALE', 'normative/SA-FEMALE', 'normative/SA-MALE',
    'thickness/CT-FEMALE', 'thickness/CT-MALE',
    'developmental/female', 'developmental/male',
    'global/brainAGE-female-1234', 'global/brainAGE-female-56789',
    'global/brainAGE-male-1234', 'global/brainAGE-male-56789',
    'network/female_young', 'network/female_old', 'network/male_young', 'network/male_old',
];
let serial = 0;
let outstanding = 0;
let peak = 0;
const initial = {};
const followups = {};
const assetFailures = {};
const assetRequests = {};
let contactRequests = 0;

// Fail each selected asset once so browser checks can exercise real recovery.
app.use((req, res, next) => {
    if (/\.(js|css|json\.gz)$/.test(req.path)) {
        assetRequests[req.path] = (assetRequests[req.path] || 0) + 1;
    }
    if (mode === 'asset-failure' && [
        '/tutorial-volume.js', '/curves/sv/femaleCentile/1.json.gz',
    ].includes(req.path) && !assetFailures[req.path]) {
        assetFailures[req.path] = 1;
        return res.status(503).type('text').send('Synthetic one-time asset failure');
    }
    if (mode === 'reference-slow' && /^\/tutorial-[a-z]+\.js$/.test(req.path)) {
        const timer = setTimeout(next, 1200);
        res.on('close', () => clearTimeout(timer));
        return;
    }
    return next();
});

const selectionTiming = `<script>
    let selectedAt;
    document.addEventListener('click', function (event) {
        if (event.target.closest('[role="option"]')) selectedAt = performance.now();
    }, true);
    document.addEventListener('load', function (event) {
        const frame = event.target;
        if (selectedAt === undefined || frame.tagName !== 'IFRAME' || frame.hidden) return;
        if (!frame.contentDocument || !frame.contentDocument.getElementById('fixture-draft')) return;
        document.getElementById('root').dataset.selectionFormMs = Math.round(performance.now() - selectedAt);
    }, true);
</script>`;

// Reproduce browser restoration after the route's first two animation frames.
const lateScrollRestoration = `<script>
    let restoreTimer;
    window.addEventListener('hashchange', function () {
        clearTimeout(restoreTimer);
        const root = document.getElementById('root');
        root.dataset.lateScrollReady = 'false';
        if (location.hash === '#/' || location.hash === '') return;
        restoreTimer = setTimeout(function () {
            window.scrollTo({ top: 780, left: 0, behavior: 'instant' });
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    root.dataset.lateScrollTop = String(window.scrollY);
                    root.dataset.lateScrollReady = 'true';
                });
            });
        }, 180);
    });
</script>`;

const scrollStabilityAudit = `<script>
    const scrollCalls = [];
    const scrollToOriginal = window.scrollTo;
    window.scrollTo = function (options) {
        scrollCalls.push({ hash: location.hash, top: window.scrollY,
            behavior: options && options.behavior, at: performance.now() });
        document.getElementById('root').dataset.scrollCalls = JSON.stringify(scrollCalls);
        return scrollToOriginal.apply(window, arguments);
    };
    let navigationEpoch = 0;
    window.addEventListener('hashchange', function () {
        const epoch = ++navigationEpoch;
        const root = document.getElementById('root');
        root.dataset.scrollSamplesReady = 'false';
        const samples = [];
        function sample() {
            if (epoch !== navigationEpoch) return;
            samples.push({ top: window.scrollY, at: performance.now() });
            if (samples.length < 24) requestAnimationFrame(sample);
            else {
                root.dataset.scrollSamples = JSON.stringify(samples);
                root.dataset.scrollSamplesReady = 'true';
            }
        }
        requestAnimationFrame(sample);
    });
</script>`;

function fixtureSource(source) {
    for (const [origin, family] of Object.entries(origins)) {
        source = source.split(origin).join(base + '/__preload-fixture/' + family);
    }
    return source.split('https://api.emailjs.com/api/v1.0/email/send-form')
        .join(base + '/__contact-fixture');
}

app.get(['/', '/index.html'], (req, res) => {
    let html = fixtureSource(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'));
    if (mode === 'priority') html = html.replace('</body>', selectionTiming + '</body>');
    if (mode === 'scroll-restore') html = html.replace('</body>', lateScrollRestoration + '</body>');
    if (mode === 'scroll-restore' || mode === 'scroll-stability')
        html = html.replace('</body>', scrollStabilityAudit + '</body>');
    res.type('html').set('Cache-Control', 'no-store').send(html.replace('<title>CentileBrain</title>', '<title>CentileBrain — PRELOAD TEST</title>'));
});
app.get('/index.js', (req, res) => {
    res.type('application/javascript').set('Cache-Control', 'no-store')
        .send(fixtureSource(fs.readFileSync(mainBundle, 'utf8')));
});
app.get('/__preload-fixture-report', (req, res) => res.json({ mode, initial, followups, outstanding, peak, assetFailures, assetRequests, contactRequests }));

app.post('/__contact-fixture', (req, res) => {
    contactRequests++;
    req.resume();
    const timer = setTimeout(() => {
        res.status(mode === 'contact-failure' ? 503 : 200).send(mode === 'contact-failure' ? 'Unavailable' : 'OK');
    }, mode === 'contact-timeout' ? 31000 : 0);
    res.on('close', () => clearTimeout(timer));
});

app.get('/__preload-fixture/:family/:model/', (req, res) => {
    const key = req.params.family + '/' + req.params.model;
    const index = valid.indexOf(key);
    if (index < 0) return res.status(404).send('Unknown local fixture');
    const followup = req.query.ready === '1';
    const session = followup ? String(req.query.session).replace(/[^0-9]/g, '') : String(++serial);
    const counter = followup ? followups : initial;
    counter[key] = (counter[key] || 0) + 1;
    outstanding++;
    peak = Math.max(peak, outstanding);
    let finished = false;
    const close = () => {
        if (!finished) {
            finished = true;
            outstanding--;
        }
    };
    res.on('finish', close);
    res.on('close', close);
    let delay = 200 + (index % 5) * 180;
    if (mode === 'mixed' && key === 'network/male_old' && !followup) delay = 19000;
    if (mode === 'priority' && !followup && Number(session) <= 3) delay = 12000;
    const timer = setTimeout(() => {
        if (res.destroyed) return;
        if (mode === 'mixed' && key === 'normative/SV-MALE') {
            res.status(503).type('html').send('<!doctype html><h1>Fixture service unavailable</h1>');
        } else if (!followup && index % 3 === 0) {
            res.status(202).type('html').set('Cache-Control', 'no-store').send(
                '<!doctype html><meta http-equiv="refresh" content="1;url=?ready=1&amp;session=' + session +
                '"><h3>Fixture: Please Wait</h3>'
            );
        } else {
            res.type('html').set('Cache-Control', 'no-store').send(
                '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' +
                '<title>Local calculator fixture</title></head><body style="font:16px sans-serif;padding:20px">' +
                '<h2>Local test calculator</h2><p id="fixture-key">' + key + '</p>' +
                '<p id="fixture-session">Session ' + session + '</p>' +
                '<label for="fixture-file">Choose Excel File</label><input type="file" id="fixture-file">' +
                '<p><label for="fixture-draft">Synthetic test input</label> ' +
                '<input type="text" id="fixture-draft"></p><button type="button">Compute fixture</button></body></html>'
            );
        }
    }, delay);
    res.on('close', () => clearTimeout(timer));
});

app.use(express.static(dist, { index: false }));
app.listen(port, '127.0.0.1', () => {
    console.log('Local synthetic calculator fixtures (' + mode + '): ' + base);
});
