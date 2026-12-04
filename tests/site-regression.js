const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');
const { runInNewContext } = require('vm');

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
browser.scrollTo = () => {};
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
require.extensions['.webp'] = (module, filename) => {
    assert.equal(fs.readFileSync(filename).toString('ascii', 8, 12), 'WEBP');
    module.exports = path.relative(path.join(__dirname, '..'), filename);
};
require.extensions['.jpg'] = (module, filename) => {
    assert.equal(fs.readFileSync(filename).readUInt16BE(0), 0xffd8);
    module.exports = path.relative(path.join(__dirname, '..'), filename);
};

const headerPath = require.resolve('../src/Home/Header.jsx');
require.cache[headerPath] = { id: headerPath, filename: headerPath, loaded: true, exports: () => null };
const messages = [];
const emailPath = require.resolve('../src/Contact/sendContactForm');
const contactTransport = require(emailPath).default;
require.cache[emailPath] = {
    id: emailPath,
    filename: emailPath,
    loaded: true,
    exports: { __esModule: true, default: (_service, _template, form) =>
        new Promise((resolve, reject) => messages.push({ form, resolve, reject })) },
};

const React = require('react');
const ReactDOM = require('react-dom');
const { act, Simulate } = require('react-dom/test-utils');
const { MemoryRouter, useHistory, useLocation } = require('react-router-dom');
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
    const frames = root.querySelectorAll('iframe:not([hidden])');
    assert(frames.length <= 1, 'More than one calculator frame visible');
    return frames[0] || null;
}

function navigationScrollChecks() {
    const ScrollToTop = require('../src/ScrollToTop.jsx').default;
    const settlePageScroll = require('../src/ScrollToTop.jsx').settlePageScroll;
    const originalScroll = browser.scrollTo;
    const originalRequest = browser.requestAnimationFrame;
    const originalCancel = browser.cancelAnimationFrame;
    const originalRestoration = Object.getOwnPropertyDescriptor(browser.history, 'scrollRestoration');
    const originalURL = browser.location.href;
    Object.defineProperty(browser.history, 'scrollRestoration', { value: 'auto', writable: true, configurable: true });
    const calls = [];
    const frames = new Map();
    let frameId = 0;
    let navigation;
    browser.scrollTo = options => calls.push(options);
    browser.requestAnimationFrame = callback => { frames.set(++frameId, callback); return frameId; };
    browser.cancelAnimationFrame = id => frames.delete(id);
    function Harness() {
        navigation = useHistory();
        return React.createElement(ScrollToTop);
    }
    function finishFrame() {
        for (let turn = 0; turn < 2; turn++) {
            assert.equal(frames.size, 1);
            const [id, callback] = [...frames][0];
            frames.delete(id);
            act(() => callback());
        }
        assert.equal(frames.size, 0);
    }
    function restorePage() {
        const event = new browser.Event('pageshow');
        Object.defineProperty(event, 'persisted', { value: true });
        act(() => { browser.dispatchEvent(event); });
    }
    try {
        dom.documentElement.scrollTop = 900;
        dom.documentElement.scrollLeft = 40;
        dom.body.scrollTop = 650;
        dom.body.scrollLeft = 30;
        mount(Harness, '/');
        assert.equal(browser.history.scrollRestoration, 'manual');
        assert.equal(calls.length, 1);
        for (const scroller of [dom.documentElement, dom.body]) {
            assert.equal(scroller.scrollTop, 0, 'Document scroll offset survived the viewport reset');
            assert.equal(scroller.scrollLeft, 0, 'Horizontal document scroll survived the reset');
        }
        finishFrame();
        assert.equal(calls.length, 1, 'Settled frames redundantly reset the viewport');
        const guardedCalls = calls.length;
        act(() => { browser.dispatchEvent(new browser.Event('hashchange')); });
        act(() => settlePageScroll());
        assert.equal(calls.length, guardedCalls, 'Hash/readiness events restarted settled navigation');
        assert.equal(frames.size, 0, 'HashRouter notification scheduled duplicate frame work');
        dom.documentElement.scrollTop = 850;
        dom.body.scrollTop = 700;
        act(() => { browser.dispatchEvent(new browser.Event('scroll')); });
        assert.equal(dom.documentElement.scrollTop, 0, 'Late native restoration survived after both animation frames');
        assert.equal(dom.body.scrollTop, 0, 'Late body restoration survived after both animation frames');
        act(() => { dom.dispatchEvent(new browser.Event('wheel')); });
        dom.documentElement.scrollTop = 450;
        act(() => { browser.dispatchEvent(new browser.Event('scroll')); });
        assert.equal(dom.documentElement.scrollTop, 450, 'Navigation guard fought intentional user scrolling');
        act(() => settlePageScroll());
        assert.equal(dom.documentElement.scrollTop, 450, 'Late tutorial download interrupted intentional scrolling');
        const routes = ['/explore', '/model', '/tutorial', '/brainAge_global', '/brainAge_network',
            '/eHarmonize', '/faq', '/team', '/publications', '/model2', '/brainAge_developmental', '/contact'];
        for (const destination of routes) {
            act(() => navigation.push('/'));
            finishFrame();
            const before = calls.length;
            dom.documentElement.scrollTop = 1400;
            dom.body.scrollTop = 900;
            act(() => navigation.push(destination));
            assert.equal(calls.length, before + 1, destination + ': no immediate reset');
            finishFrame();
            assert.equal(dom.documentElement.scrollTop, 0, destination + ': root scroll was retained');
            assert.equal(dom.body.scrollTop, 0, destination + ': body scroll was retained');
            assert.equal(calls.length, before + 1, destination + ': repeated resets during entrance');
        }
        act(() => navigation.push('/tutorial?view=code'));
        act(() => navigation.push('/tutorial?view=links'));
        act(() => navigation.goBack());
        assert.equal(frames.size, 1, 'Rapid navigation retained obsolete scroll callbacks');
        finishFrame();
        act(() => navigation.push('/tutorial?view=code'));
        finishFrame();
        browser.history.replaceState(null, '', '/#/tutorial');
        const link = dom.createElement('a');
        link.href = '#/tutorial';
        dom.body.appendChild(link);
        const click = options => act(() => { link.dispatchEvent(new browser.MouseEvent('click', {
            bubbles: true, cancelable: true, button: 0, ...options,
        })); });
        try {
            const before = calls.length;
            browser.history.replaceState(null, '', '/#/');
            const routerClick = event => {
                event.preventDefault();
                browser.history.replaceState(null, '', '/#/tutorial');
            };
            link.addEventListener('click', routerClick);
            click();
            link.removeEventListener('click', routerClick);
            assert.equal(calls.length, before, 'Router URL update was mistaken for a repeated-link click');
            dom.documentElement.scrollTop = 500;
            click();
            assert.equal(calls.length, before + 1, 'Same-destination HashRouter links did not reset scroll');
            finishFrame();
            assert.equal(calls.length, before + 1);
            act(() => { browser.dispatchEvent(new browser.Event('pageshow')); });
            assert.equal(calls.length, before + 1, 'Initial page load interrupted manual scrolling');
            dom.body.scrollTop = 700;
            restorePage();
            assert.equal(dom.body.scrollTop, 0, 'Browser page restoration retained its scroll');
            finishFrame();
            assert.equal(calls.length, before + 2);
            for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true },
                { altKey: true }, { button: 1 }, { button: 2 }]) {
                click(options);
                assert.equal(frames.size, 0, 'Modified link activation reset the current page');
            }
            for (const destination of ['https://example.invalid/#/tutorial', '#/privacy', '#section']) {
                link.href = destination;
                click();
                assert.equal(frames.size, 0, 'Unrelated link activation reset the current page');
            }
            link.href = '#/tutorial';
            link.target = '_blank';
            click();
            assert.equal(frames.size, 0);
            link.target = '';
            link.setAttribute('download', 'tutorial');
            click();
            assert.equal(frames.size, 0);
            act(() => { browser.dispatchEvent(new browser.Event('hashchange')); });
            assert.equal(frames.size, 0, 'Native hash event duplicated the active navigation');
            act(() => { dom.dispatchEvent(new browser.Event('wheel')); });
            dom.body.scrollTop = 450;
            act(() => { browser.dispatchEvent(new browser.Event('hashchange')); });
            assert.equal(dom.body.scrollTop, 0, 'Unguarded native hash navigation retained its offset');
            finishFrame();
        } finally {
            link.parentNode.removeChild(link);
        }
        assert(calls.every(options => options.top === 0 && options.left === 0 && options.behavior === 'auto'));
        act(() => navigation.push('/'));
        act(() => ReactDOM.unmountComponentAtNode(root));
        assert.equal(frames.size, 0, 'Unmount retained a scroll reset');
        restorePage();
        assert.equal(frames.size, 0, 'Unmount retained a page-restoration listener');
        assert.equal(browser.history.scrollRestoration, 'auto');
    } finally {
        browser.scrollTo = originalScroll;
        browser.requestAnimationFrame = originalRequest;
        browser.cancelAnimationFrame = originalCancel;
        if (originalRestoration) Object.defineProperty(browser.history, 'scrollRestoration', originalRestoration);
        else delete browser.history.scrollRestoration;
        browser.history.replaceState(null, '', originalURL);
    }
    console.log('PASS homepage destinations, same-route hash links, native hash events, modified/external clicks, history/query navigation and scroll cleanup');
}

function homepageMapChecks() {
    const VisitorMap = require('../src/Home/Map.jsx').default;
    mount(VisitorMap, '/');
    const map = root.querySelector('img');
    assert.equal(map.getAttribute('loading'), 'lazy');
    assert.equal(map.getAttribute('width'), '450');
    assert.equal(map.getAttribute('height'), '221');
    assert.equal(root.querySelector('a').href, 'https://mapmyvisitors.com/web/1bxe2');
    const sources = map.getAttribute('srcset').split(', ');
    assert.equal(sources.length, 3);
    for (let i = 0; i < sources.length; i++) {
        const [source, descriptor] = sources[i].split(' ');
        const url = new URL(source);
        assert.equal(url.hostname, 'mapmyvisitors.com');
        assert.equal(url.searchParams.get('w'), String([450, 900, 1350][i]));
        assert.equal(descriptor, [450, 900, 1350][i] + 'w');
        assert.equal(url.searchParams.get('d'), '-GUhPO3DPtoufQvyW5I-7nFm3o4l1md0ZmxqtMLNspo');
    }
    console.log('PASS responsive visitor map sources, unchanged tracker identity, layout dimensions and lazy loading');
}

function homepageSlideChecks() {
    const Features = require('../src/Home/Features.jsx').default;
    const originalObserver = browser.IntersectionObserver;
    const originalMedia = browser.matchMedia;
    const originalScroll = browser.HTMLElement.prototype.scrollIntoView;
    let observer;
    const observed = [];
    const jumps = [];

    browser.IntersectionObserver = class {
        constructor(callback) { this.callback = callback; observer = this; }
        observe(slide) { observed.push(slide); }
        disconnect() { this.disconnected = true; }
    };
    browser.HTMLElement.prototype.scrollIntoView = function (options) {
        jumps.push({ id: this.id, ...options });
    };

    try {
        mount(Features, '/');
        const rail = root.querySelector('.home-slide-rail');
        const railRange = root.querySelector('.home-slide-rail-range');
        const slides = [...root.querySelectorAll('.home-slide')];
        const stops = [...root.querySelectorAll('.home-slide-stop')];
        const routes = ['/explore', '/model', '/tutorial', '/brainAge_global', '/brainAge_network',
            '/eHarmonize', '/faq', '/team', '/publications'];
        assert.deepEqual(observed, [railRange, ...slides]);
        assert.equal(rail.hasAttribute('data-visible'), false);
        assert.deepEqual(slides.map(slide => slide.querySelector('a').getAttribute('href')), routes);
        const images = slides.map(slide => slide.querySelector('img'));
        const imagePaths = images.map(image => image.getAttribute('src'));
        assert.equal(new Set(imagePaths).size, routes.length);
        assert.deepEqual(imagePaths.slice(3, 6).map(src => path.basename(src)), [
            'global-brainage.webp', 'network-brainage.webp', 'eharmonize.webp',
        ]);
        for (const image of images) {
            const src = image.getAttribute('src');
            assert.match(src, /^src\/Home\/data\/slides\/[a-z-]+\.webp$/);
            assert.equal(image.getAttribute('loading'), 'lazy');
        }
        assert.deepEqual(stops.map(stop => stop.getAttribute('aria-controls')), slides.map(slide => slide.id));
        assert.deepEqual(stops.map(stop => stop.textContent), slides.map(slide => slide.querySelector('h2').textContent));
        act(() => observer.callback([
            { target: railRange, isIntersecting: true, intersectionRatio: 0.08 },
            { target: slides[0], intersectionRatio: 0.85 },
        ]));
        assert.equal(rail.hasAttribute('data-visible'), true);
        assert.equal(stops[0].getAttribute('aria-current'), 'step');
        assert.equal(root.querySelector('.home-slide[data-active]'), slides[0]);
        act(() => Simulate.click(stops[8]));
        assert.deepEqual(jumps[0], { id: slides[8].id, block: 'start', behavior: 'smooth' });
        browser.matchMedia = query => ({ ...originalMedia(query), matches: true });
        act(() => Simulate.click(stops[0]));
        assert.deepEqual(jumps[1], { id: slides[0].id, block: 'start', behavior: 'instant' });
        act(() => observer.callback([{ target: slides[0], intersectionRatio: 0.5 }]));
        assert.equal(rail.hasAttribute('data-visible'), true);
        assert.equal(root.querySelector('.home-slide-stop[aria-current]'), null);
        assert.equal(root.querySelector('.home-slide[data-active]'), null);
        act(() => observer.callback([{ target: railRange, isIntersecting: false, intersectionRatio: 0 }]));
        assert.equal(rail.hasAttribute('data-visible'), false);
        const image = images[0];
        act(() => Simulate.error(image));
        assert.equal(image.hidden, true);
        assert.equal(slides[0].querySelector('a').textContent, 'Explore Dataset');
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(observer.disconnected, true);
        console.log('PASS nine homepage destinations, lazy local artwork, rail visibility, reduced motion and image fallback');
    } finally {
        browser.IntersectionObserver = originalObserver;
        browser.matchMedia = originalMedia;
        browser.HTMLElement.prototype.scrollIntoView = originalScroll;
    }
}

function slidePointerChecks() {
    const useSlidePointer = require('../src/Home/useSlidePointer').default;
    const originalMedia = browser.matchMedia;
    const originalRequest = browser.requestAnimationFrame;
    const originalCancel = browser.cancelAnimationFrame;
    const frames = new Map();
    const panStyles = new Map();
    let nextFrame = 0;
    let measurements = 0;
    let trackPointer = true;
    const mediaListeners = new Set();
    browser.matchMedia = query => ({
        ...originalMedia(query),
        get matches() { return trackPointer; },
        addListener: listener => mediaListeners.add(listener),
        removeListener: listener => mediaListeners.delete(listener),
    });
    browser.requestAnimationFrame = callback => {
        frames.set(++nextFrame, callback);
        return nextFrame;
    };
    browser.cancelAnimationFrame = id => frames.delete(id);

    function Deck() {
        const deck = React.useRef(null);
        useSlidePointer(deck);
        return React.createElement('div', { ref: deck }, [1, 2].map(key =>
            React.createElement('a', { key, className: 'home-slide-link' })));
    }

    function dispatch(target, type, pointerType = 'mouse') {
        const event = dom.createEvent('Event');
        event.initEvent(type, true, true);
        Object.assign(event, { pointerType, clientX: 200, clientY: 35 });
        target.dispatchEvent(event);
    }

    function flush() {
        assert.equal(frames.size, 1, 'Pointer movement should share one frame');
        const [id, callback] = frames.entries().next().value;
        frames.delete(id);
        callback();
    }

    try {
        mount(Deck, '/');
        const [first, second] = root.querySelectorAll('.home-slide-link');
        for (const link of [first, second]) {
            // The legacy DOM does not implement CSS custom properties.
            const properties = new Map();
            panStyles.set(link, properties);
            link.style.setProperty = (name, value) => properties.set(name, value);
            link.style.removeProperty = name => properties.delete(name);
            link.closest = () => link;
            link.getBoundingClientRect = () => {
                measurements++;
                return { top: 16, left: 16, width: 240, height: 48 };
            };
        }

        for (let frame = 0; frame < 24; frame++) {
            for (let event = 0; event < 10; event++) dispatch(first, 'pointermove');
            flush();
        }
        assert.equal(measurements, 1);
        dispatch(second, 'pointermove');
        flush();
        assert.equal(measurements, 2);
        for (const type of ['scroll', 'resize']) {
            dispatch(second, 'pointermove');
            dispatch(browser, type);
            assert.equal(frames.size, 0);
            dispatch(second, 'pointermove');
            flush();
        }
        assert.equal(measurements, 4);
        dispatch(first, 'pointermove', 'touch');
        assert.equal(frames.size, 0);
        dispatch(first, 'pointermove');
        flush();
        assert(panStyles.get(first).has('--slide-pan-x'));
        dispatch(first, 'pointermove');
        trackPointer = false;
        for (const listener of mediaListeners) listener({ matches: false });
        assert.equal(frames.size, 0, 'Motion preference change left a pending animation frame');
        assert.equal(panStyles.get(first).has('--slide-pan-x'), false);
        assert.equal(panStyles.get(first).has('--slide-pan-y'), false);
        dispatch(first, 'pointermove');
        assert.equal(frames.size, 0);
        trackPointer = true;
        dispatch(second, 'pointermove');
        flush();
        dispatch(second, 'pointercancel');
        assert.equal(panStyles.get(second).has('--slide-pan-x'), false);
        console.log('PASS 240 pointer movements, cached geometry, preference changes and pointer cancellation');
    } finally {
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(mediaListeners.size, 0, 'Motion preference listener leaked after unmount');
        browser.matchMedia = originalMedia;
        browser.requestAnimationFrame = originalRequest;
        browser.cancelAnimationFrame = originalCancel;
    }
}

function homepageArtworkSweepChecks() {
    const MainBanner = require('../src/Home/MainBanner.jsx').default;
    const originalObserver = browser.IntersectionObserver;
    let observer;

    browser.IntersectionObserver = class {
        constructor(callback) { this.callback = callback; observer = this; }
        observe(target) { this.target = target; }
        disconnect() { this.disconnected = true; }
    };

    try {
        mount(MainBanner, '/');
        const art = root.querySelector('.home-hero-visual');
        const photo = art.querySelector('.home-hero-photo');
        const sweepState = () => art.getAttribute('data-sweep');
        const intersect = isIntersecting => act(() => observer.callback([{ isIntersecting }]));
        const finish = propertyName => act(() => Simulate.transitionEnd(photo, { propertyName }));

        assert.equal(observer.target, art.querySelector('.home-hero-sweep-anchor'));
        assert.equal(art.getAttribute('aria-hidden'), 'true');
        assert.equal(art.querySelector('button'), null);
        intersect(false);
        assert.equal(sweepState(), 'ready');
        intersect(true);
        assert.equal(sweepState(), 'visible');
        intersect(false);
        assert.equal(sweepState(), 'leaving');
        finish('transform');
        assert.equal(sweepState(), 'leaving');
        intersect(true);
        finish('mask-position');
        assert.equal(sweepState(), 'visible');
        intersect(false);
        finish('-webkit-mask-position-x');
        assert.equal(sweepState(), 'ready');
        intersect(true);
        assert.equal(sweepState(), 'visible');
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(observer.disconnected, true);

        browser.IntersectionObserver = undefined;
        mount(MainBanner, '/');
        assert.equal(root.querySelector('.home-hero-visual').getAttribute('data-sweep'), 'visible');
        console.log('PASS decorative homepage artwork, entry, interrupted exit and visibility fallback');
    } finally {
        browser.IntersectionObserver = originalObserver;
    }
}

function routeMotionChecks() {
    const RouteMotion = require('../src/RouteMotion.jsx').default;
    const instances = [];
    const originalObserver = browser.IntersectionObserver;
    const originalMutations = browser.MutationObserver;
    const originalMatchMedia = browser.matchMedia;
    const mutations = [];
    browser.MutationObserver = class {
        constructor(callback) { this.callback = callback; mutations.push(this); }
        observe() {}
        disconnect() { this.disconnected = true; }
    };
    browser.IntersectionObserver = class {
        constructor(callback) {
            this.callback = callback;
            this.observed = new Set();
            this.disconnected = false;
            instances.push(this);
        }
        observe(element) { this.observed.add(element); }
        unobserve(element) { this.observed.delete(element); }
        disconnect() {
            this.disconnected = true;
            this.observed.clear();
        }
    };

    function renderRoute(key) {
        act(() => {
            ReactDOM.render(React.createElement(RouteMotion, { key },
                React.createElement('button', { 'data-scroll-reveal': '' }, 'Open ' + key),
                React.createElement('p', null, key)), root);
        });
        assert.equal(root.querySelectorAll('.site-route').length, 1);
        return root.querySelector('button');
    }

    try {
        for (let index = 0; index < 40; index++) {
            const button = renderRoute('Page ' + index);
            const observer = instances[index];
            assert.deepEqual([...observer.observed], [button]);
            observer.callback([{ target: button, isIntersecting: false }]);
            assert.equal(button.hasAttribute('data-revealed'), false);
            observer.callback([{ target: button, isIntersecting: true }]);
            assert.equal(button.hasAttribute('data-revealed'), true);
            assert.equal(observer.observed.size, 0);
            if (index > 0) assert.equal(instances[index - 1].disconnected, true);
        }

        const surface = root.querySelector('.site-route');
        const chunk = dom.createElement('article');
        chunk.innerHTML = '<div data-scroll-reveal>Loaded content</div><p data-scroll-reveal>Other content</p>';
        const [late, removed] = Array.from(chunk.children);
        surface.appendChild(chunk);
        mutations[39].callback([{ addedNodes: [chunk] }]);
        assert.equal(instances[39].observed.size, 2);
        chunk.removeChild(removed);
        mutations[39].callback([{ addedNodes: [] }]);
        instances[39].callback([{ target: late, isIntersecting: true }, { target: removed, isIntersecting: true }]);
        assert(late.hasAttribute('data-revealed'));
        assert(!removed.hasAttribute('data-revealed'));
        assert.equal(instances[39].observed.size, 0);
        surface.removeChild(chunk);

        browser.matchMedia = query => ({ ...originalMatchMedia(query), matches: true });
        assert.equal(renderRoute('Reduced motion').hasAttribute('data-revealed'), false);
        assert.equal(instances[39].disconnected, true);
        assert.equal(mutations[39].disconnected, true);
        assert.equal(instances.length, 40);
        browser.matchMedia = originalMatchMedia;
        browser.IntersectionObserver = undefined;
        assert.equal(renderRoute('Observer unavailable').textContent, 'Open Observer unavailable');
        assert.equal(instances.length, 40);
        console.log('PASS 40 route changes, late content reveals, detached nodes and reduced-motion fallback');
    } finally {
        browser.IntersectionObserver = originalObserver;
        browser.MutationObserver = originalMutations;
        browser.matchMedia = originalMatchMedia;
    }
}

function sectionNavigationChecks() {
    const ToolSection = require('../src/ToolSection.jsx').default;
    const pages = ['First', 'Second', 'Third'].map(label => ({
        path: '/' + label.toLowerCase(),
        label,
        component: () => React.createElement('main', null, label),
    }));

    function Section() {
        const { pathname } = useLocation();
        const activeIndex = pages.findIndex(page => page.path === pathname);
        return React.createElement(ToolSection, {
            label: 'Test section', pages, activeIndex, routePath: pathname,
        });
    }

    mount(Section, '/second');
    const nav = root.querySelector('nav[aria-label="Test section"]');
    const links = [...nav.querySelectorAll('a')];
    assert.deepEqual(links.map(link => link.getAttribute('href')), pages.map(page => page.path));
    assert.equal(nav.querySelector('[aria-current="page"]'), links[1]);

    for (let round = 0; round < 25; round++) {
        for (const index of [2, 0, 1, 1]) {
            const link = links[index];
            act(() => {
                link.focus();
                Simulate.click(link, { button: 0 });
            });
            assert.equal(root.querySelector('nav'), nav);
            assert.deepEqual([...nav.querySelectorAll('[aria-current="page"]')], [link]);
            assert.equal(dom.activeElement, link);
            assert.equal(root.querySelectorAll('main').length, 1);
            assert.equal(root.querySelector('main').textContent, pages[index].label);
        }
    }

    console.log('PASS 100 section selections, persistent navigation, focus and current link');
}

function tutorialNavigationChecks() {
    const TutorialLayout = require('../src/Tutorial/TutorialLayout.jsx').default;
    const ReferencePage = require('../src/ReferencePage.jsx').default;
    const paths = ['/tutorial', '/tutorial2', '/tutorial3', '/tutorial4'];
    const originalObserver = browser.ResizeObserver;
    const originalAdd = browser.addEventListener;
    const originalRemove = browser.removeEventListener;
    const observers = [];
    browser.ResizeObserver = class {
        constructor(callback) { this.callback = callback; observers.push(this); }
        observe(target) { this.target = target; }
        disconnect() { this.disconnected = true; }
    };
    function Topics() {
        const { pathname } = useLocation();
        return React.createElement(TutorialLayout, null,
            React.createElement('main', { key: pathname }, pathname));
    }
    try {
        mount(Topics, paths[0]);
        const nav = root.querySelector('nav');
        const links = [...nav.querySelectorAll('a')];
        let previousDocument = root.querySelector('main');
        for (let round = 0; round < 20; round++) {
            for (const index of [1, 3, 2, 0]) {
                act(() => {
                    links[index].focus();
                    Simulate.click(links[index], { button: 0 });
                });
                assert.equal(root.querySelector('nav'), nav);
                assert.deepEqual([...nav.querySelectorAll('a')], links);
                assert.deepEqual([...nav.querySelectorAll('[aria-current="page"]')], [links[index]]);
                assert.equal(dom.activeElement, links[index]);
                assert.equal(root.querySelector('main').textContent, paths[index]);
                assert.notEqual(root.querySelector('main'), previousDocument);
                previousDocument = root.querySelector('main');
                observers[0].callback();
            }
        }
        assert.equal(observers.length, 1, 'Topic changes recreated the resize observer');
        assert.equal(observers[0].target, nav);
        act(() => ReactDOM.unmountComponentAtNode(root));
        assert.equal(observers[0].disconnected, true);

        const pending = () => new Promise(() => {});
        function LoadingTopic() {
            return React.createElement(TutorialLayout, null,
                React.createElement(ReferencePage, { page: pending, embedded: true }));
        }
        mount(LoadingTopic, paths[0]);
        assert.equal(root.querySelectorAll('nav').length, 1, 'Loading duplicated tutorial navigation');
        assert.equal(root.querySelectorAll('.site-tutorial-page').length, 1);
        assert.equal(root.querySelectorAll('main').length, 1);
        act(() => ReactDOM.unmountComponentAtNode(root));
        assert.equal(observers[1].disconnected, true);
        browser.ResizeObserver = undefined;
        const resizeListeners = new Set();
        browser.addEventListener = function (name, callback, options) {
            if (name === 'resize') resizeListeners.add(callback);
            return originalAdd.call(this, name, callback, options);
        };
        browser.removeEventListener = function (name, callback, options) {
            if (name === 'resize') resizeListeners.delete(callback);
            return originalRemove.call(this, name, callback, options);
        };
        mount(Topics, paths[0]);
        assert.equal(resizeListeners.size, 1, 'Missing resize fallback');
        act(() => [...resizeListeners][0]());
        act(() => ReactDOM.unmountComponentAtNode(root));
        assert.equal(resizeListeners.size, 0, 'Resize fallback leaked after leaving tutorials');
        console.log('PASS 80 tutorial selections, persistent controls and focus, resize fallback/cleanup and single loading navigation');
    } finally {
        browser.ResizeObserver = originalObserver;
        browser.addEventListener = originalAdd;
        browser.removeEventListener = originalRemove;
    }
}

function pageArrivalChecks() {
    const RouteMotion = require('../src/RouteMotion.jsx').default;
    const usePageArrival = require('../src/usePageArrival').default;
    const groups = [['/explore', '/explore2'], ['/tutorial', '/tutorial2', '/tutorial3']];
    let history;

    function TestRoutes() {
        history = useHistory();
        const { pathname } = useLocation();
        const pageArrival = usePageArrival(pathname, groups);
        return React.createElement(RouteMotion, { key: pathname, pageArrival },
            React.createElement('main', null, pathname));
    }

    const go = pathname => act(() => { history.push(pathname); });
    const surface = () => root.querySelector('.site-route');
    function check(pathname, direction) {
        assert.equal(root.querySelectorAll('.site-route').length, 1);
        assert.equal(surface().getAttribute('data-page-arrival'), direction);
        assert.equal(surface().getAttribute('aria-hidden'), null);
        assert.equal(surface().querySelector('main').textContent, pathname);
        assert.equal(root.querySelector('.page-transition'), null);
    }

    mount(TestRoutes, '/explore');
    check('/explore', null);
    go('/explore2');
    check('/explore2', 'forward');
    act(() => { history.goBack(); });
    check('/explore', 'back');
    act(() => { history.goForward(); });
    check('/explore2', 'forward');

    for (let change = 0; change < 60; change++) {
        const reverse = change % 2 === 0;
        const target = reverse ? '/explore' : '/explore2';
        go(target);
        check(target, reverse ? 'back' : 'forward');
    }

    const current = surface();
    go('/explore2?view=full');
    check('/explore2', 'forward');
    assert.equal(surface(), current);

    go('/EXPLORE2/');
    check('/EXPLORE2/', null);
    go('/explore');
    check('/explore', 'back');
    go('/tutorial');
    check('/tutorial', 'page');
    go('/tutorial3');
    check('/tutorial3', 'forward');
    go('/');
    check('/', 'page');
    console.log('PASS 60 rapid route changes, history, query updates and equivalent paths with immediate content');
}

function faqChecks() {
    const FaqPage = require('../src/Faq/FaqPage.jsx').default;
    const RouteMotion = require('../src/RouteMotion.jsx').default;
    const originalMedia = browser.matchMedia;
    const originalObserver = browser.IntersectionObserver;
    const observed = new Set();

    browser.IntersectionObserver = class {
        observe(element) { observed.add(element); }
        unobserve(element) { observed.delete(element); }
        disconnect() { observed.clear(); }
    };

    function FaqRoute() {
        return React.createElement(RouteMotion, null, React.createElement(FaqPage));
    }

    try {
        for (const reducedMotion of [false, true]) {
            browser.matchMedia = query => ({
                ...originalMedia(query),
                matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
            });
            mount(FaqRoute, '/faq');

            const list = root.querySelector('.site-faq-list');
            const rows = [...list.querySelectorAll('.site-faq-row')];
            assert.equal(rows.length, 18);
            assert.equal(observed.size, 0);
            const buttons = rows.map(row => {
                assert.equal(row.querySelector('.MuiCollapse-root'), null);
                return row.querySelector('[role="button"][aria-expanded]');
            });
            const panels = buttons.map(button => {
                const panel = dom.getElementById(button.getAttribute('aria-controls'));
                assert.equal(panel.getAttribute('role'), 'region');
                assert.equal(panel.getAttribute('aria-labelledby'), button.id);
                return panel;
            });
            const checkOpen = index => {
                buttons.forEach((button, current) => {
                    const open = current === index;
                    const panel = panels[current].parentElement;
                    assert.equal(button.getAttribute('aria-expanded'), String(open));
                    assert.equal(panel.getAttribute('aria-hidden'), open ? null : 'true');
                    assert.equal(panel.hasAttribute('inert'), !open);
                });
                const animatedAnswers = list.querySelectorAll('.site-faq-row.Mui-expanded .site-faq-answer');
                assert.equal(animatedAnswers.length, index < 0 ? 0 : 1);
                if (index >= 0) assert(panels[index].contains(animatedAnswers[0]));
            };

            checkOpen(-1);
            act(() => {
                buttons[0].focus();
                Simulate.keyDown(buttons[0], { key: 'Enter' });
            });
            checkOpen(0);
            assert.equal(dom.activeElement, buttons[0]);
            const last = buttons[buttons.length - 1];
            act(() => {
                last.focus();
                Simulate.keyDown(last, { key: ' ' });
                Simulate.keyUp(last, { key: ' ' });
            });
            checkOpen(buttons.length - 1);
            assert.equal(dom.activeElement, last);
            act(() => Simulate.click(last));
            checkOpen(-1);

            const chevron = buttons[0].querySelector('.MuiAccordionSummary-expandIcon');
            act(() => Simulate.click(chevron));
            checkOpen(0);
            act(() => {
                Simulate.click(buttons[0]);
                Simulate.click(buttons[0]);
            });
            checkOpen(0);
            act(() => Simulate.click(buttons[0]));
            checkOpen(-1);

            for (let change = 0; change < 180; change++) {
                const index = (change * 5) % buttons.length;
                act(() => Simulate.click(buttons[index]));
                checkOpen(index);
            }
            assert.deepEqual([...list.querySelectorAll('.site-faq-row')], rows);
            assert.equal(observed.size, 0);
            assert(panels[9].querySelectorAll('br').length > 0);
            assert.equal(panels[12].querySelector('a').target, '_blank');
        }
    } finally {
        browser.matchMedia = originalMedia;
        browser.IntersectionObserver = originalObserver;
    }
    console.log('PASS 360 rapid FAQ selections, single animated answer, stable rows, double clicks and keyboard focus');
}

function publicationChecks() {
    const Publications = require('../src/Publications/PublicationsPage.jsx').default;
    let rerender;

    function PublicationRoute() {
        const [revision, setRevision] = React.useState(0);
        rerender = () => setRevision(current => current + 1);
        return React.createElement('div', { 'data-revision': revision }, React.createElement(Publications));
    }

    mount(PublicationRoute, '/publications');
    const list = root.querySelector('.site-publication-list');
    const links = [...list.querySelectorAll('a.pub-button')];
    const urls = links.map(link => link.getAttribute('href'));
    assert.equal(links.length, 16);
    assert.equal(new Set(urls).size, 16);
    assert(urls.every(url => url.startsWith('https://')));
    assert.deepEqual(Array.from(list.children, group => group.querySelectorAll('.publication-item').length), [8, 7, 1]);
    assert.equal(list.querySelector('[data-scroll-reveal]'), null);

    for (const link of links) {
        assert.equal(link.target, '_blank');
        assert.equal(link.rel, 'noopener noreferrer');
        act(() => {
            link.focus();
            rerender();
        });
        assert.equal(dom.activeElement, link);
    }
    assert.deepEqual([...list.querySelectorAll('a.pub-button')], links);
    console.log('PASS 16 publication links, stable rows and preserved keyboard focus across rerenders');
}

function teamPageChecks() {
    const TeamPage = require('../src/Team/TeamPage.jsx').default;
    const paths = ['sophia', 'paul', 'ruiyang', 'shalaila', 'yuetong', 'kdu', 'ali', 'faye',
        'yixuan', null, 'shiyu', 'vera', 'amirhossein'];
    const photoNames = ['sophia.jpg', 'Paull.png', 'ruiyang2.jpg', 'Shalaila.jpg', 'yuetong.jpg',
        'DU_Kevin.jpg', 'LI_Andrew.jpg', 'Faye.jpg', 'yixuan.jpg', 'chuntong.jpg', 'shiyu.jpg',
        'vera.jpg', 'Amirhossein.jpeg'];
    const profileUrl = 'https://www.polyu.edu.hk/rs/people/research-assistant-professors/dr-kevin-yu/';
    const kevinPosition = paths.indexOf('faye');
    const expectedLinks = paths.map(slug => slug && '/' + slug);
    expectedLinks.splice(kevinPosition, 0, profileUrl);
    const portraitUrls = photoNames.map(name => 'https://centilebrainwebsiteimage.s3.amazonaws.com/' + name);
    portraitUrls.splice(kevinPosition, 0, 'src/Team/photos/kevin-yu.jpg');
    const initials = ['SF', 'PT', 'RG', 'SH', 'YY', 'KD', 'AL', 'KY', 'FN', 'YQ', 'CG', 'SC', 'VF', 'AM'];
    for (let round = 0; round < 10; round++) {
        mount(TeamPage, '/team');
        const cards = [...root.querySelectorAll('.team-grid > li > .team-card')];
        assert.equal(root.querySelector('main h1').textContent, 'Our Team');
        assert.deepEqual(cards.map(card => card.getAttribute('href')), expectedLinks);
        assert.equal(cards[kevinPosition].querySelector('h2').textContent, 'Dr. Kevin Yu');
        assert.equal(cards[kevinPosition].querySelector('p').textContent, 'Data Scientist');

        cards.forEach((card, index) => {
            const name = card.querySelector('h2');
            const role = card.querySelector('p');
            const photo = card.querySelector('img');
            const src = photo.getAttribute('src');
            assert(name.textContent && role.textContent);
            if (expectedLinks[index]) {
                assert.equal(card.target, '_blank');
                assert.equal(card.getAttribute('rel'), 'noopener noreferrer');
                assert(card.querySelector('.team-card-action'));
            } else {
                assert.equal(name.textContent, 'Chuntong Gao');
                assert.equal(card.tagName, 'ARTICLE');
                assert.equal(card.querySelector('a, .team-card-action, [tabindex]'), null);
                assert.equal(card.getAttribute('tabindex'), null);
            }
            assert.equal(photo.getAttribute('loading'), index < 3 ? 'eager' : 'lazy');
            assert.equal(src, portraitUrls[index]);
            assert(!photo.classList.contains('site-hover-media'));
            assert(card.querySelector('.team-portrait [data-scroll-reveal]'));
            assert(!card.hasAttribute('data-scroll-reveal'));
            const previousFocus = dom.activeElement;
            if (expectedLinks[index]) card.focus();
            act(() => Simulate.error(photo));
            assert.equal(card.querySelector('img'), null);
            assert.equal(card.querySelector('.team-portrait-fallback').textContent, initials[index]);
            assert.equal(card.querySelector('h2'), name);
            assert.equal(card.querySelector('p'), role);
            assert.equal(dom.activeElement, expectedLinks[index] ? card : previousFocus);
        });
    }

    const Card = require('../src/Team/Card.jsx').default;
    mount(Card, '/team', { path: '/sophia', name: 'Dr. Sophia Frangou', title: 'Neuroscientist' });
    assert.equal(root.querySelector('img'), null);
    assert.equal(root.querySelector('.team-portrait-fallback').textContent, 'SF');
    assert.equal(root.querySelector('h2').textContent, 'Dr. Sophia Frangou');
    assert.equal(root.querySelector('a').getAttribute('href'), '/sophia');
    console.log('PASS 14 Core Team portraits, 13 profile links, 140 photo failures and keyboard focus');
}

function withCalculatorTimers(check) {
    const originalSetTimeout = global.setTimeout;
    const originalClearTimeout = global.clearTimeout;
    const originalReadyState = Object.getOwnPropertyDescriptor(dom, 'readyState');
    const originalOnline = Object.getOwnPropertyDescriptor(browser.navigator, 'onLine');
    const originalConfirm = browser.confirm;
    const originalNow = Date.now;
    const timers = new Map();
    let readyState = 'complete';
    let online = true;
    let confirmReload = true;
    let confirmations = 0;
    let now = originalNow();
    Date.now = () => now;
    Object.defineProperty(dom, 'readyState', { configurable: true, get: () => readyState });
    Object.defineProperty(browser.navigator, 'onLine', { configurable: true, get: () => online });
    browser.confirm = () => { confirmations++; return confirmReload; };
    global.setTimeout = (callback, delay, ...args) => {
        if (![150, 60000].includes(delay) && !(delay >= 1000 && delay <= 16000)) {
            return originalSetTimeout(callback, delay, ...args);
        }
        const timer = {};
        timers.set(timer, { delay, run: () => callback(...args) });
        return timer;
    };
    global.clearTimeout = timer => {
        if (!timers.delete(timer)) originalClearTimeout(timer);
    };
    function advance(delay) {
        act(() => {
            for (const [timer, entry] of [...timers]) {
                if (entry.delay === delay && timers.delete(timer)) entry.run();
            }
        });
    }
    const count = delay => [...timers.values()].filter(entry => entry.delay === delay).length;
    function setOnline(value) {
        online = value;
        act(() => {
            const event = dom.createEvent('Event');
            event.initEvent(online ? 'online' : 'offline', false, false);
            browser.dispatchEvent(event);
        });
    }
    try {
        check({ advance, count, setReadyState: state => { readyState = state; }, setOnline, elapse: ms => { now += ms; },
            setConfirm: value => { confirmReload = value; }, confirmations: () => confirmations });
    } finally {
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        if (originalReadyState) Object.defineProperty(dom, 'readyState', originalReadyState);
        else delete dom.readyState;
        if (originalOnline) Object.defineProperty(browser.navigator, 'onLine', originalOnline);
        else delete browser.navigator.onLine;
        browser.confirm = originalConfirm;
        Date.now = originalNow;
        global.setTimeout = originalSetTimeout;
        global.clearTimeout = originalClearTimeout;
    }
}

function calculatorChecks({ advance, count }) {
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
                assert.equal(count(150), 1);
                advance(150);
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
    const openingStatus = root.querySelector('.tool-frame-status');
    assert.equal(frame.getAttribute('loading'), 'eager');
    assert.equal(root.querySelector('.tool-calculator a'), null);
    act(() => Simulate.load(frame));
    assert.equal(root.querySelector('.tool-frame-status'), openingStatus);
    assert.equal(openingStatus.getAttribute('aria-hidden'), 'true');
    assert.equal(root.querySelector('.tool-calculator a'), null);
    act(() => Simulate.click(buttons[2]));
    assert.equal(selectedFrame(), frame, 'Reselecting the active measure reloaded the calculator');

    for (let round = 0; round < 20; round++) {
        act(() => Simulate.click(buttons[1]));
        act(() => Simulate.change(root.querySelector('input[name="male"]'), { target: { checked: true } }));
        act(() => Simulate.click(buttons[0]));
        assert.equal(selectedFrame(), null);
        assert.equal(root.querySelectorAll('iframe').length, 1, 'Intermediate choices started a calculator');
        assert(frame.hidden);
        assert.equal(frame.tabIndex, -1);
        assert.equal(frame.getAttribute('aria-hidden'), 'true');
        assert.equal(count(150), 1);
        act(() => Simulate.click(buttons[2]));
        act(() => Simulate.change(root.querySelector('input[name="female"]'), { target: { checked: true } }));
        assert.equal(selectedFrame(), frame, 'Switching back should reuse the completed frame');
        assert.equal(count(150), 0);
        assert.equal(count(60000), 0);
        assert.equal(root.querySelector('.tool-frame-status [role="status"]'), null);
    }

    act(() => Simulate.click(buttons[1]));
    advance(150);
    const thickness = selectedFrame();
    assert.equal(root.querySelectorAll('iframe').length, 2);
    assert.match(thickness.getAttribute('src'), /CT-FEMALE/);
    act(() => Simulate.load(thickness));
    act(() => Simulate.click(buttons[0]));
    advance(150);
    const volume = selectedFrame();
    assert.match(volume.getAttribute('src'), /SV-FEMALE/);
    act(() => Simulate.load(volume));
    act(() => Simulate.click(buttons[2]));
    assert.equal(selectedFrame(), frame, 'Surface Area reopened after both other models');
    assert.deepEqual([...root.querySelectorAll('iframe')], [frame, thickness, volume]);
    assert(thickness.hidden);
    assert(volume.hidden);
    assert.equal(count(60000), 1);
    advance(60000);
    assert.equal(root.querySelectorAll('iframe').length, 1, 'Inactive calculator did not expire');
    assert.equal(selectedFrame(), frame);
    act(() => Simulate.click(buttons[1]));
    advance(150);
    const newThickness = selectedFrame();
    assert.notEqual(newThickness, thickness);
    act(() => Simulate.click(buttons[2]));
    act(() => Simulate.load(newThickness));
    assert.equal(selectedFrame(), frame, 'An abandoned request displaced the ready calculator');
    assert.equal(root.querySelector('.tool-frame-status [role="status"]'), null);
    console.log('PASS 750 model interactions, 20 rapid switch bursts, cached frame reuse, expiry and stale events');
}

function loadingChecks({ advance, count, setReadyState, setOnline, setConfirm, confirmations }) {
    const ToolCalculator = require('../src/ToolCalculator.jsx').default;
    const url = 'https://brainage.shinyapps.io/female/';
    const props = { title: 'Test calculator', url, preconnect: 'https://brainage.shinyapps.io' };
    function parentLoad() {
        setReadyState('complete');
        act(() => {
            const event = dom.createEvent('Event');
            event.initEvent('load', false, false);
            browser.dispatchEvent(event);
        });
    }
    function assertNonblocking(frame) {
        assert.equal(frame.hasAttribute('aria-hidden'), false);
        assert.equal(frame.hasAttribute('tabindex'), false);
        assert.equal(frame.hidden, false);
        assert.equal(root.querySelector('.tool-frame-tools'), null);
        assert.equal(root.querySelector('.tool-calculator .site-loading-lines'), null);
    }

    setReadyState('interactive');
    mount(ToolCalculator, '/', props);
    const panel = root.querySelector('.tool-calculator-frame');
    const originalFrame = selectedFrame();
    assert(originalFrame, 'Selected calculator must start without waiting for the parent document');
    assert.equal(originalFrame.getAttribute('loading'), 'eager');
    assertNonblocking(originalFrame);
    assert.equal(panel.querySelector('a'), null);
    assert.equal(count(8000), 1);
    assert.equal(count(16000), 1);
    assert.equal(root.querySelector('[role="status"]').textContent, 'Opening calculator…');
    assert(panel.querySelector('.tool-frame-status [data-pending] .site-loading-mark'));
    setOnline(false);
    assert.equal(root.querySelector('[role="status"]').textContent, 'Offline. Reconnect first.');
    assert.equal(root.querySelector('.tool-frame-status button').disabled, true);
    setOnline(true);
    assert.equal(root.querySelector('[role="status"]').textContent, 'Opening calculator…');
    assert.equal(selectedFrame(), originalFrame);
    advance(8000);
    assert.equal(root.querySelector('[role="status"]').textContent, 'Still connecting…');
    assert.equal(root.querySelector('.tool-frame-status [data-pending]'), null);
    assert.equal(panel.querySelector('a'), null);
    advance(16000);
    assert.equal(root.querySelector('[role="status"]').textContent, 'No response yet.');
    assert.equal(panel.querySelector('.tool-frame-status a').getAttribute('href'), url);
    assert.equal(originalFrame, selectedFrame(), 'An overdue request must not restart automatically');
    parentLoad();
    assert.equal(selectedFrame(), originalFrame, 'Parent load must not remount the selected frame');
    const retryControl = root.querySelector('.tool-frame-status button');
    retryControl.focus();
    setConfirm(false);
    act(() => Simulate.click(retryControl));
    assert.equal(selectedFrame(), originalFrame);
    assert.equal(dom.activeElement, retryControl);
    setConfirm(true);
    act(() => Simulate.click(retryControl));
    assert.equal(dom.activeElement, panel);
    assert.notEqual(selectedFrame(), originalFrame);
    assert.equal(selectedFrame().getAttribute('src'), url);
    assert.equal(root.querySelector('.tool-calculator-frame'), panel);
    for (let attempt = 0; attempt < 30; attempt++) {
        const previous = selectedFrame();
        assert.equal(count(8000), 1);
        assert.equal(count(16000), 1);
        if (attempt % 3 === 0) {
            act(() => Simulate.error(previous));
            assert.equal(root.querySelector('[role="status"]').textContent, 'Unable to connect.');
            assert.equal(panel.querySelector('.tool-frame-status a').getAttribute('href'), url);
            assert.equal(count(8000), 0);
            assert.equal(count(16000), 0);
        } else {
            advance(8000);
            assert.equal(root.querySelector('[role="status"]').textContent, 'Still connecting…');
            if (attempt % 3 === 2) {
                advance(16000);
                assert.equal(root.querySelector('[role="status"]').textContent, 'No response yet.');
            }
        }
        assert.equal(root.querySelector('.tool-frame-status [data-pending]'), null);
        const retryButton = root.querySelector('.tool-frame-status button');
        const dialogs = confirmations();
        act(() => {
            Simulate.click(retryButton);
            Simulate.click(retryButton);
        });
        assert.equal(confirmations(), dialogs + 1, 'Rapid repeated clicks must not start twice');
        const next = selectedFrame();
        assert.notEqual(next, previous);
        assert.equal(next.getAttribute('src'), url);
        assert.equal(next.getAttribute('height'), '1000');
        assertNonblocking(next);
        act(() => Simulate.load(previous));
        assert(root.querySelector('.tool-frame-status [data-pending]'));
        assert.equal(next.hasAttribute('data-document-loaded'), false);
        assert.equal(root.querySelector('.tool-calculator-frame'), panel);
    }
    const loadedFrame = selectedFrame();
    const fadingStatus = panel.querySelector('.tool-frame-status');
    let revealRuns = 0;
    const reveal = { animationName: 'calculator-reveal', currentTime: 440, play: () => { revealRuns++; } };
    loadedFrame.getAnimations = () => [reveal];
    advance(8000);
    root.querySelector('.tool-frame-status button').focus();
    // A hosted startup page can be the iframe's first loaded document (HTTP 202).
    act(() => Simulate.load(loadedFrame));
    assert.equal(count(8000), 0);
    assert.equal(count(16000), 0);
    assert.equal(panel.querySelector('.tool-frame-status'), fadingStatus, 'The loading status must stay mounted for its exit transition');
    assert.equal(fadingStatus.getAttribute('aria-hidden'), 'true');
    assert.equal(fadingStatus.querySelector('[role="status"], button, a'), null);
    assert.equal(revealRuns, 0, 'The initial reveal runs through CSS');
    assert(loadedFrame.hasAttribute('data-document-loaded'));
    assert(!loadedFrame.hasAttribute('data-load-ready'), 'A document load does not prove the hosted model is ready');
    assert.equal(panel.getAttribute('data-load-state'), 'document-loaded');
    assert.equal(dom.activeElement, panel, 'Finishing while Retry is focused should preserve keyboard access');
    assertNonblocking(loadedFrame);
    for (let reload = 0; reload < 20; reload++) {
        // The host may refresh its own startup page and later deliver the real form.
        act(() => Simulate.load(loadedFrame));
        assert.equal(selectedFrame(), loadedFrame);
        assert.equal(revealRuns, reload + 1);
        assert.equal(reveal.currentTime, 0);
        assert.equal(panel.querySelector('[role="status"]'), null);
        assert.equal(count(8000), 0);
    }
    loadedFrame.getAnimations = () => [];
    act(() => Simulate.load(loadedFrame));
    assert.equal(revealRuns, 20, 'Reduced motion leaves no animation to replay');
    const reloadControl = root.querySelector('.tool-frame-reload');
    assert(reloadControl, 'A loaded startup/error document must still have a recovery action');
    setConfirm(false);
    act(() => Simulate.click(reloadControl));
    assert.equal(selectedFrame(), loadedFrame, 'Canceling reload must preserve the session');
    setConfirm(true);
    act(() => Simulate.click(reloadControl));
    assert.notEqual(selectedFrame(), loadedFrame);
    assert.equal(selectedFrame().getAttribute('src'), url);
    assert.equal(count(16000), 1);

    // The hosted document may arrive before the parent has finished other assets.
    setReadyState('interactive');
    mount(ToolCalculator, '/', props);
    const earlyFrame = selectedFrame();
    assert.equal(earlyFrame.getAttribute('loading'), 'eager');
    act(() => Simulate.load(earlyFrame));
    assert.equal(root.querySelector('.tool-frame-status [role="status"]'), null);
    parentLoad();
    assert.equal(selectedFrame(), earlyFrame);
    assert.equal(earlyFrame.getAttribute('loading'), 'eager');
    assert(earlyFrame.hasAttribute('data-document-loaded'));

    // Even a parent stuck at its initial loading state must not gate the frame.
    setReadyState('loading');
    mount(ToolCalculator, '/', props);
    assert.equal(selectedFrame().getAttribute('loading'), 'eager');
    assertNonblocking(selectedFrame());
    assert.equal(dom.querySelectorAll('head link[rel="preconnect"][href="https://brainage.shinyapps.io"]').length, 1);
    assert.equal(count(8000), 1);
    act(() => { ReactDOM.unmountComponentAtNode(root); });
    assert.equal(count(8000), 0);
    assert.equal(count(16000), 0);
    console.log('PASS eager startup, offline and overdue recovery, 20 hosted refreshes, 30 guarded retries and session reset confirmation');
}

function selectValue(index, value) {
    const button = root.querySelectorAll('[aria-haspopup="listbox"]')[index];
    act(() => Simulate.mouseDown(button, { button: 0 }));
    const option = dom.querySelector('[role="option"][data-value="' + value + '"]');
    assert(option, 'Missing choice ' + value);
    act(() => Simulate.click(option));
}

function regressionImageBufferChecks() {
    const Graphs = require('../src/Explore/Graphs.jsx').default;
    const selection = { gender: 'female', morphometric: 'volumes', value: 'thalamus', MFPCurve: true };
    mount(Graphs, '/explore2', selection);
    const [left, right] = [...root.querySelectorAll('.tool-plot-image img')];
    assert.equal(root.querySelectorAll('.tool-plot-status [data-pending]').length, 2);
    assert.equal(left.getAttribute('width'), '992');
    assert.equal(left.getAttribute('height'), '744');
    act(() => Simulate.load(left));
    assert(left.hasAttribute('data-load-ready'));
    assert(!left.hasAttribute('aria-hidden'));
    assert.equal(root.querySelectorAll('.tool-plot-status [data-pending]').length, 1);
    act(() => Simulate.error(right));
    assert.equal(root.querySelectorAll('.tool-plot-status [data-pending]').length, 0);
    assert.match(root.querySelector('.tool-plot-status [role="status"]').textContent, /Unable to load/);
    mount(Graphs, '/explore2', { ...selection, value: 'caudate' });
    act(() => Simulate.load(right));
    assert.equal(root.querySelectorAll('.tool-plot-status [data-pending]').length, 2);
    console.log('PASS independent chart image loads, broken image feedback and reselection');
}

function startupBufferChecks() {
    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
    const startupCases = ['script first', 'styles first', 'cached styles', 'slow', 'stylesheet error', 'bundle error',
        'common error', 'early error', 'empty mount'];
    for (const outcome of startupCases) {
        const page = legacyTest('jsdom').jsdom(html, {
            features: { FetchExternalResources: false, ProcessExternalResources: false },
        });
        try {
            const root = page.getElementById('root');
            const styles = page.getElementById('site-styles-bundle');
            const main = page.getElementById('site-main-bundle');
            const common = page.getElementById('site-common-bundle');
            const recovery = page.getElementById('site-startup-recovery');
            const status = recovery.querySelector('[role="status"]');
            const retry = recovery.querySelector('a');

            assert.equal(styles.media, 'print');
            assert(main.hasAttribute('defer'));
            assert(root.hasAttribute('inert'));
            assert(recovery.hidden);
            assert(!page.querySelector('#site-startup, #site-startup-continue, #site-startup-progress'));
            if (outcome === 'cached styles') styles.media = 'all';
            if (outcome === 'early error') common.setAttribute('data-load-error', '');

            let pending;
            let reloads = 0;
            let started = 0;
            let interactiveOnStart = false;
            const win = page.defaultView;
            win.addEventListener('centilebrain:preload-start', () => {
                started++;
                interactiveOnStart = !root.hasAttribute('data-opening') && !root.hasAttribute('inert');
            });
            runInNewContext(page.getElementById('site-startup-script').textContent, {
                document: page,
                window: {
                    location: { reload() { reloads++; } },
                    dispatchEvent: win.dispatchEvent.bind(win),
                    setTimeout(handler, delay) {
                        assert.equal(delay, 8000);
                        pending = handler;
                        return 1;
                    },
                    clearTimeout() { pending = undefined; },
                },
            });

            function dispatch(target, type) {
                const event = page.createEvent('Event');
                event.initEvent(type, false, true);
                target.dispatchEvent(event);
                return event;
            }

            function mountPage() {
                root.innerHTML = '<main>Ready</main>';
                dispatch(main, 'load');
            }

            if (outcome === 'slow') {
                pending();
                assert.match(status.textContent, /taking longer/);
                assert(!recovery.hidden);
                assert(dispatch(retry, 'click').defaultPrevented);
                assert.equal(reloads, 1);
            }

            if (outcome === 'stylesheet error') dispatch(styles, 'error');
            if (outcome === 'bundle error') dispatch(main, 'error');
            if (outcome === 'common error') dispatch(common, 'error');
            if (outcome === 'empty mount') dispatch(main, 'load');

            if (outcome.endsWith('error') || outcome === 'empty mount') {
                assert(!recovery.hidden);
                assert.match(status.textContent, /could not open/);
                dispatch(styles, 'load');
                mountPage();
                assert(root.hasAttribute('data-opening'));
                assert.equal(pending, undefined);
                assert.equal(started, 0);
                continue;
            }

            if (outcome === 'styles first') {
                dispatch(styles, 'load');
                assert(root.hasAttribute('data-opening'));
                assert.equal(started, 0);
                mountPage();
            } else {
                mountPage();
                if (outcome !== 'cached styles') {
                    assert(root.hasAttribute('data-opening'));
                    assert.equal(started, 0);
                    dispatch(styles, 'load');
                }
            }

            assert.equal(started, 1);
            assert(interactiveOnStart);
            assert(!root.hasAttribute('aria-hidden'));
            assert(!root.hasAttribute('inert'));
            assert(!root.hasAttribute('data-opening'));
            assert(recovery.hidden);
            assert.equal(pending, undefined);

            dispatch(styles, 'load');
            dispatch(main, 'load');
            assert.equal(started, 1, 'Repeated asset events restarted calculator preloading');
        } finally {
            page.defaultView.close();
        }
    }
    console.log('PASS immediate site entry, single background preload start, both asset orders and asset recovery');
}

async function referencePageChecks() {
    let referenceLinks = 0;
    let internalLinks = 0;
    for (const source of ['../src/Tutorial/tutorial1.html.js', '../src/Tutorial/tutorial2.html.js',
        '../src/Tutorial/tutorial3.html.js', '../src/Tutorial/tutorial4.html.js', '../src/Model/model2.html.js']) {
        const html = require(source);
        for (const match of html.matchAll(/<a\b[^>]*href="([^"]*)"/g)) {
            referenceLinks++;
            assert.match(match[1], /^(https?:\/\/|mailto:|#)/, source + ': invalid reference link ' + match[1]);
            if (match[1].includes('#/')) {
                internalLinks++;
                for (const base of ['http://localhost:8000/', 'http://localhost:8123/nested/',
                    'https://centilebrain.org/']) {
                    const destination = new URL(match[1], base);
                    assert.equal(destination.origin, new URL(base).origin,
                        source + ': internal action leaves the current website');
                    assert.equal(destination.pathname, new URL(base).pathname,
                        source + ': internal action leaves the current hosting path');
                    assert(['/explore', '/tutorial', '/model', '/brainAge_developmental']
                        .includes(destination.hash.slice(1)), 'Unexpected reference destination');
                }
            }
        }
    }
    assert(referenceLinks > 50);
    assert.equal(internalLinks, 7, 'A tutorial or model-guide action is missing');
    const { referencePage, default: ReferencePage } = require('../src/ReferencePage.jsx');
    const originalSet = browser.setTimeout;
    const originalClear = browser.clearTimeout;
    const originalConsole = console.error;
    const timers = new Map();
    let serial = 0;
    const main = dom.createElement('script');
    main.id = 'site-main-bundle';
    main.src = 'http://localhost:8000/nested/index.js?version=1';
    dom.head.appendChild(main);
    browser.setTimeout = (callback, delay) => {
        assert.equal(delay, 15000);
        timers.set(++serial, callback);
        return serial;
    };
    browser.clearTimeout = id => timers.delete(id);
    const pendingScript = () => dom.head.querySelector('script:not(#site-main-bundle)');
    const Page = () => React.createElement('h1', null, 'Recovered reference page');
    let loads = 0;
    const load = referencePage('tutorial-volume', resolve => { loads++; resolve({ default: Page }); });
    try {
        let first = load();
        assert.equal(load(), first, 'Concurrent visits duplicated the download');
        assert.equal(pendingScript().src, 'http://localhost:8000/nested/tutorial-volume.js');
        assert.equal(loads, 0, 'require.ensure ran before the script registered');
        pendingScript().onerror();
        await assert.rejects(first, /download failed/);
        assert.equal(timers.size, 0);
        assert.equal(pendingScript(), null);

        first = load();
        const lateLoad = pendingScript().onload;
        [...timers.values()][0]();
        await assert.rejects(first, /timed out/);
        lateLoad();
        assert.equal(loads, 0);
        assert.equal(timers.size, 0);
        const recovered = load();
        pendingScript().onload();
        assert.equal((await recovered).default, Page);
        assert.equal(await load(), await recovered);
        assert.equal(loads, 1);
        assert.equal(pendingScript(), null);
        assert.equal(timers.size, 0);

        const malformed = referencePage('invalid-page', resolve => resolve(undefined));
        const invalid = malformed();
        pendingScript().onload();
        await assert.rejects(invalid, TypeError);
        assert.equal(timers.size, 0, 'Invalid module exports left a loading deadline behind');
        const invalidRetry = malformed();
        assert.notEqual(invalidRetry, invalid, 'Invalid module rejection stayed cached');
        pendingScript().onerror();
        await assert.rejects(invalidRetry, /download failed/);

        // React.lazy caches rejected promises; retry must create a fresh lazy type.
        let rejectPage;
        let visits = 0;
        const retryable = () => {
            visits++;
            return visits === 1 ? new Promise((resolve, reject) => { rejectPage = reject; })
                : Promise.resolve({ default: Page });
        };
        console.error = () => {};
        mount(ReferencePage, '/tutorial', { page: retryable });
        assert.equal(root.querySelectorAll('.site-tutorial-navigation a').length, 4,
            'Cold tutorial loading removed the navigation');
        assert.equal(root.querySelectorAll('.site-tutorial-navigation [aria-current="page"]').length, 1);
        await act(async () => { rejectPage(new Error('Synthetic offline failure')); });
        assert.match(root.textContent, /Unable to open this page/);
        const retry = [...root.querySelectorAll('button')].find(button => button.textContent === 'Retry');
        assert(retry);
        await act(async () => { Simulate.click(retry); });
        assert.match(root.textContent, /Recovered reference page/);
        assert.equal(visits, 2);
        mount(ReferencePage, '/contact', { page: () => Promise.resolve({ default: Page }) });
        mount(ReferencePage, '/tutorial', { page: retryable });
        assert.match(root.textContent, /Recovered reference page/,
            'A cached tutorial visit flashed the loading fallback');
        assert.doesNotMatch(root.textContent, /Opening page/);
        assert.equal(visits, 2, 'A cached tutorial revisited its loader');

        let failedVisits = 0;
        const failsOnce = () => ++failedVisits === 1
            ? Promise.reject(new Error('Synthetic first-visit failure'))
            : Promise.resolve({ default: Page });
        mount(ReferencePage, '/tutorial', { page: failsOnce });
        await act(async () => {});
        assert.match(root.textContent, /Unable to open this page/);
        mount(ReferencePage, '/tutorial', { page: failsOnce });
        await act(async () => {});
        assert.match(root.textContent, /Recovered reference page/,
            'Leaving and revisiting a failed tutorial retained a rejected lazy type');
        assert.equal(failedVisits, 2);

        let broken = true;
        const RenderPage = () => {
            if (broken) throw new Error('Synthetic component failure');
            return React.createElement(Page);
        };
        mount(ReferencePage, '/tutorial', { page: () => Promise.resolve({ default: RenderPage }) });
        await act(async () => {});
        assert.match(root.textContent, /Unable to open this page/);
        broken = false;
        await act(async () => { Simulate.click(root.querySelector('button')); });
        assert.match(root.textContent, /Recovered reference page/);
    } finally {
        browser.setTimeout = originalSet;
        browser.clearTimeout = originalClear;
        console.error = originalConsole;
        main.parentNode.removeChild(main);
        act(() => ReactDOM.unmountComponentAtNode(root));
    }
    console.log('PASS reference download errors, shared requests, nested paths, timeout, late completion, retry cache and render boundary');
}

async function curveViewerLoadingChecks() {
    const folder = path.resolve(__dirname, '../src/Explore');
    const html = fs.readFileSync(path.join(folder, 'curve-viewer.html'), 'utf8');
    const source = fs.readFileSync(path.join(folder, 'curve-viewer.js'), 'utf8');
    const chartFile = 'sv/femaleCentile/1.json.gz';
    const compressed = require('zlib').gzipSync(JSON.stringify({ data: [{ y: [1] }], layout: {}, config: {} }));
    const tick = () => new Promise(resolve => setImmediate(resolve));

    for (const curve of [chartFile, 'ct/maleCentile/69.json.gz']) {
        const page = legacyTest('jsdom').jsdom(html, {
            url: 'http://localhost:8000/curves/index.html?curve=' + encodeURIComponent(curve),
            features: { FetchExternalResources: false, ProcessExternalResources: false },
        });
        const feedback = page.getElementById('feedback');
        const retry = page.getElementById('retry');
        const plot = () => page.getElementById('plot');
        const requests = [];
        const draws = [];
        let timeout;

        try {
            runInNewContext(source, {
                document: page, URLSearchParams, AbortController,
                fetch(url, { signal }) {
                    assert.equal(url, chartFile);
                    return new Promise((resolve, reject) => {
                        requests.push(resolve);
                        signal.addEventListener('abort', () => reject(new Error('Timeout')));
                    });
                },
                window: {
                    location: page.defaultView.location,
                    pako: require('pako'),
                    Plotly: {
                        newPlot(target) { return new Promise((resolve, reject) => draws.push({ target, resolve, reject })); },
                    },
                    setTimeout(handler, delay) {
                        assert.equal(delay, 15000);
                        timeout = handler;
                        return 1;
                    },
                    clearTimeout() { timeout = undefined; },
                },
            });

            if (curve !== chartFile) {
                assert.match(feedback.textContent, /could not be found/);
                assert.equal(requests.length, 0);
                assert(!feedback.hasAttribute('data-pending'));
                assert.equal(plot().getAttribute('aria-busy'), 'false');
                continue;
            }

            function assertFailed() {
                assert.match(feedback.textContent, /Unable to load/);
                assert.equal(retry.hidden, false);
                assert(!feedback.hasAttribute('data-pending'));
                assert.equal(plot().getAttribute('aria-busy'), 'false');
                assert.equal(timeout, undefined);
            }

            assert(feedback.hasAttribute('data-pending'));
            timeout();
            await tick();
            assertFailed();
            for (let attempt = 0; attempt < 20; attempt++) {
                const count = requests.length;
                retry.click();
                retry.click();
                assert.equal(requests.length, count + 1);
                assert(feedback.hasAttribute('data-pending'));
                requests[count]({ ok: false });
                await tick();
                assertFailed();
            }

            retry.click();
            requests[requests.length - 1]({ ok: true, arrayBuffer: async () => new Uint8Array([0]) });
            await tick();
            assert.equal(draws.length, 0);
            assertFailed();

            retry.click();
            requests[requests.length - 1]({ ok: true, arrayBuffer: async () => compressed });
            await tick();
            assert.equal(draws.length, 1);
            assert(feedback.hasAttribute('data-pending'));
            assert(!plot().hasAttribute('data-load-ready'));
            draws[0].reject(new Error('Synthetic draw failure'));
            await tick();
            assertFailed();
            retry.click();
            requests[requests.length - 1]({ ok: true, arrayBuffer: async () => compressed });
            await tick();
            const abandoned = plot();
            timeout();
            await tick();
            assertFailed();
            assert.notEqual(plot(), abandoned, 'Timed-out renderer still owns the current target');
            assert.equal(abandoned.parentNode, null);
            retry.click();
            requests[requests.length - 1]({ ok: true, arrayBuffer: async () => compressed });
            await tick();
            draws[2].resolve();
            await tick();
            assert(feedback.hidden);
            assert(!feedback.hasAttribute('data-pending'));
            assert(plot().hasAttribute('data-load-ready'));
            assert.equal(plot().getAttribute('aria-busy'), 'false');
            assert.equal(timeout, undefined);
            draws[1].target.textContent = 'Late render';
            draws[1].resolve();
            await tick();
            assert.equal(plot().textContent, '', 'A stale renderer overwrote the recovered chart');
            assert(feedback.hidden, 'Late completion changed current feedback');
        } finally {
            page.defaultView.close();
        }
    }
    console.log('PASS curve buffer, invalid paths, timeout, 20 retries, draw failure and render readiness');
}

async function dropdownChecks() {
    const BrainAgeModel = require('../src/BrainAge/BrainAgeModel.jsx').default;
    const originalMedia = browser.matchMedia;
    const waitForDismissal = () => act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
    });

    try {
        for (const reducedMotion of [false, true]) {
            browser.matchMedia = query => ({
                ...originalMedia(query),
                matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
            });
            mount(BrainAgeModel, '/brainAge_global', { activeIndex: 1 });
            const triggers = root.querySelectorAll('[aria-haspopup="listbox"]');
            const [sex] = triggers;
            assert.equal(triggers.length, 2);

            for (let round = 0; round < 20; round++) {
                for (const trigger of triggers) {
                    act(() => {
                        trigger.focus();
                        Simulate.keyDown(trigger, { key: 'ArrowDown' });
                    });
                    const menu = dom.querySelector('.tool-select-menu');
                    const option = menu.querySelector('[role="option"]');
                    assert.equal(dom.querySelectorAll('.tool-select-menu').length, 1);
                    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
                    assert.equal(menu.style.top, trigger.getBoundingClientRect().bottom + 'px');
                    assert.match(menu.style.transition, reducedMotion ? /^opacity 0ms / : /^opacity 220ms /);
                    assert(!menu.style.transition.includes('transform'));
                    act(() => Simulate.keyDown(option, { key: 'Escape' }));
                    assert.equal(trigger.hasAttribute('aria-expanded'), false);
                    await waitForDismissal();
                    assert.equal(dom.querySelector('.tool-select-menu'), null);
                    assert.equal(dom.activeElement, trigger);

                    act(() => Simulate.mouseDown(trigger, { button: 0 }));
                    const pointerMenu = dom.querySelector('.tool-select-menu');
                    let modal = pointerMenu.parentElement;
                    while (modal.getAttribute('role') !== 'presentation') modal = modal.parentElement;
                    const backdrop = modal.firstElementChild;
                    act(() => Simulate.click(backdrop));
                    await waitForDismissal();
                    assert.equal(dom.querySelector('.tool-select-menu'), null);
                    assert.notEqual(dom.activeElement, trigger, 'One outside click must clear pointer focus');
                    const field = trigger.parentElement.parentElement;
                    assert.equal(field.querySelector('.MuiOutlinedInput-root').classList.contains('Mui-focused'), false);
                    if (field.querySelector('input').value === '') {
                        assert.equal(field.querySelector('label').classList.contains('MuiInputLabel-shrink'), false);
                    }
                }

                selectValue(0, round % 2 === 0 ? 'female' : 'male');
                await waitForDismissal();
                assert.equal(sex.textContent, round % 2 === 0 ? 'Female' : 'Male');
                assert.notEqual(dom.activeElement, sex, 'Mouse selection must also clear pointer focus');
            }
            assert.equal(selectedFrame(), null);
        }
    } finally {
        browser.matchMedia = originalMedia;
    }
    console.log('PASS 80 keyboard dismissals, 80 single-click outside dismissals, 40 selections, focus reset and reduced motion');

    const Explore = require('../src/Explore/ExplorePage2.jsx').default;
    mount(Explore, '/explore2');
    const regionField = () => root.querySelector('.tool-region-filters [aria-haspopup="listbox"]');
    const regionSelections = [
        ['volumes', 'nucleusaccumbens', 'Nucleus Accumbens', 7],
        ['area', '1', 'banks of the superior temporal sulcus', 34],
        ['thickness', '34', 'insula', 34],
    ];
    assert.equal(regionField(), null);
    for (const [measure, value, label, optionCount] of regionSelections) {
        selectValue(1, measure);
        await waitForDismissal();
        assert.equal(root.querySelectorAll('.tool-region-filters .tool-select').length, 1);
        const trigger = regionField();
        assert.equal(trigger.id, measure + '-select');
        act(() => Simulate.keyDown(trigger, { key: 'ArrowDown' }));
        const menu = dom.querySelector('.tool-select-menu');
        const options = [...menu.querySelectorAll('[role="option"]')];
        assert.equal(options.length, optionCount);
        assert.equal(menu.querySelector('.MuiTouchRipple-root'), null);
        const option = options.find(item => item.getAttribute('data-value') === value);
        act(() => Simulate.click(option));
        await waitForDismissal();
        assert.equal(trigger.textContent, label);
    }

    for (const [measure, , label] of regionSelections) {
        selectValue(1, measure);
        await waitForDismissal();
        assert.equal(regionField().id, measure + '-select');
        assert.equal(regionField().textContent, label);
    }
    selectValue(0, 'female');
    await waitForDismissal();
    assert.deepEqual([...root.querySelectorAll('.tool-plot-frame')].map(frame => frame.getAttribute('src')),
        [34, 68].map(file => './curves/index.html?curve=' + encodeURIComponent('ct/femaleCentile/' + file + '.json.gz')));
    console.log('PASS active curve selector only, 75 options, remembered selections and chart URLs');
}

async function dropdownEdgeChecks() {
    const BrainAgeModel = require('../src/BrainAge/BrainAgeModel.jsx').default;
    const ToolSelect = require('../src/ToolSelect.jsx').default;
    const MenuItem = require('@material-ui/core/MenuItem').default;
    const originalMedia = browser.matchMedia;
    const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    const open = trigger => act(() => {
        trigger.focus();
        Simulate.keyDown(trigger, { key: 'ArrowDown' });
    });
    const outside = () => {
        let modal = dom.querySelector('.tool-select-menu').parentElement;
        while (modal.getAttribute('role') !== 'presentation') modal = modal.parentElement;
        act(() => Simulate.click(modal.firstElementChild, { detail: 1 }));
    };

    try {
        for (const reduced of [false, true]) {
            browser.matchMedia = query => ({ ...originalMedia(query), matches: reduced });
            mount(BrainAgeModel, '/brainAge_global', { activeIndex: 1 });
            const [sex, age] = root.querySelectorAll('[aria-haspopup="listbox"]');
            act(() => Simulate.mouseDown(sex, { button: 2 }));
            assert.equal(dom.querySelector('.tool-select-menu'), null, 'Right-click opened the menu');

            open(sex);
            act(() => Simulate.click(dom.querySelector('[data-value="female"]'), { detail: 0 }));
            await settle();
            assert.equal(dom.activeElement, sex, 'Assistive activation must retain keyboard focus');
            open(sex);
            act(() => Simulate.click(dom.querySelector('[data-value="female"]'), { detail: 1 }));
            await settle();
            assert.equal(sex.textContent, 'Female');
            assert.notEqual(dom.activeElement, sex, 'Reselecting the same value left mouse focus behind');

            open(sex);
            act(() => Simulate.keyDown(dom.querySelector('[data-value="male"]'), { key: 'Enter' }));
            await settle();
            assert.equal(sex.textContent, 'Male');
            assert.equal(dom.activeElement, sex, 'Enter selection must retain keyboard focus');

            open(sex);
            outside();
            act(() => age.focus());
            await settle();
            assert.equal(dom.activeElement, age, 'A closing menu stole focus from another field');

            open(sex);
            outside();
            act(() => Simulate.mouseDown(sex, { button: 0 }));
            await settle();
            assert.equal(sex.getAttribute('aria-expanded'), 'true');
            assert.equal(dom.querySelectorAll('.tool-select-menu').length, 1);
            assert(dom.querySelector('.tool-select-menu').contains(dom.activeElement), 'Reopening lost menu focus');
            act(() => { ReactDOM.unmountComponentAtNode(root); });
            await settle();
            assert.equal(dom.querySelector('.tool-select-menu'), null, 'Unmount left an orphaned menu');

            mount(ToolSelect, '/test', { id: 'disabled-select', label: 'Disabled', value: '', disabled: true,
                children: React.createElement(MenuItem, { value: 'a' }, 'A') });
            const disabled = root.querySelector('[aria-haspopup="listbox"]');
            act(() => Simulate.mouseDown(disabled, { button: 0 }));
            assert.equal(dom.querySelector('.tool-select-menu'), null);
            assert.equal(disabled.getAttribute('tabindex'), null);
        }
    } finally {
        browser.matchMedia = originalMedia;
    }
    console.log('PASS assistive activation, Enter, same-value selection, focus handoff, rapid reopening, disabled fields and unmount');
}

async function curveViewerCompatibilityChecks() {
    const folder = path.resolve(__dirname, '../src/Explore');
    const html = fs.readFileSync(path.join(folder, 'curve-viewer.html'), 'utf8');
    const source = fs.readFileSync(path.join(folder, 'curve-viewer.js'), 'utf8');
    const valid = { data: [{ x: [1], y: [2] }], layout: {}, config: {} };
    for (const [name, Controller, specification] of [
        ['missing AbortController', undefined, valid],
        ['empty traces', AbortController, { ...valid, data: [] }],
        ['non-array traces', AbortController, { ...valid, data: {} }],
        ['missing layout', AbortController, { ...valid, layout: null }],
        ['invalid configuration', AbortController, { ...valid, config: 'invalid' }],
    ]) {
        const page = legacyTest('jsdom').jsdom(html, {
            url: 'http://localhost:8000/curves/index.html?curve=sv%2FfemaleCentile%2F1.json.gz',
            features: { FetchExternalResources: false, ProcessExternalResources: false },
        });
        let draws = 0;
        let pending = false;
        try {
            const result = runInNewContext(source, {
                document: page, URLSearchParams, AbortController: Controller,
                fetch: async () => ({ ok: true, arrayBuffer: async () =>
                    require('zlib').gzipSync(JSON.stringify(specification)) }),
                window: {
                    location: page.defaultView.location, pako: require('pako'),
                    Plotly: { newPlot() { draws++; return Promise.resolve(); } },
                    setTimeout() { pending = true; return 1; },
                    clearTimeout() { pending = false; },
                },
            });
            await assert.doesNotReject(Promise.resolve(result), name);
            assert.equal(draws, 0, name + ' must not render a misleading chart');
            assert.match(page.getElementById('status').textContent, /Unable to load/, name);
            assert.equal(page.getElementById('retry').hidden, false, name);
            assert.equal(page.getElementById('plot').getAttribute('aria-busy'), 'false', name);
            assert.equal(pending, false, name + ' leaked a timeout');
        } finally {
            page.defaultView.close();
        }
    }
    console.log('PASS unsupported abort API and malformed chart payloads fail visibly without rendering');
}

function contactCleanupChecks() {
    const Contact = require('../src/Contact/ContactPage.jsx').default;
    const originalSetTimeout = global.setTimeout;
    const originalClearTimeout = global.clearTimeout;
    const timers = new Map();
    global.setTimeout = (callback, delay, ...args) => {
        if (delay !== 10) return originalSetTimeout(callback, delay, ...args);
        const id = {};
        timers.set(id, callback);
        return id;
    };
    global.clearTimeout = id => {
        if (!timers.delete(id)) originalClearTimeout(id);
    };
    try {
        mount(Contact, '/contact');
        const form = root.querySelector('form');
        for (let index = 0; index < 20; index++) act(() => Simulate.submit(form));
        assert.equal(timers.size, 1, 'Repeated invalid submissions accumulated animation callbacks');
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(timers.size, 0, 'Leaving contact left a state update scheduled');
    } finally {
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        global.setTimeout = originalSetTimeout;
        global.clearTimeout = originalClearTimeout;
    }
    console.log('PASS 20 invalid contact submissions share one timer and clean up on navigation');
}

function assertBrainAgeSelectionReset(model) {
    const controls = root.querySelector('.tool-brainage-controls');
    const values = [...controls.querySelectorAll('input')].map(field => field.value);
    assert.deepEqual(values, model.ages && !model.beforeSex ? ['', ''] : ['']);
    assert.equal(controls.querySelector('[aria-expanded="true"]'), null);
    assert.equal(selectedFrame(), null);
}

function brainAgeChecks() {
    const BrainAgeModel = require('../src/BrainAge/BrainAgeModel.jsx').default;
    for (const sex of ['female', 'male']) {
        mount(BrainAgeModel, '/brainAge_developmental', { activeIndex: 0 });
        assert.equal(selectedFrame(), null);
        selectValue(0, sex);
        assert.equal(selectedFrame().getAttribute('src'), 'https://brainage.shinyapps.io/' + sex + '/');
        for (const age of ['1234', '56789']) {
            mount(BrainAgeModel, '/brainAge_global', { activeIndex: 1 });
            selectValue(1, age);
            assert.equal(selectedFrame(), null);
            selectValue(0, sex);
            assert.equal(selectedFrame().getAttribute('src'), 'https://cb-brainage.shinyapps.io/brainAGE-' + sex + '-' + age + '/');
        }
        for (const age of ['young', 'old']) {
            mount(BrainAgeModel, '/brainAge_network', { activeIndex: 2 });
            selectValue(0, sex);
            assert.equal(selectedFrame(), null);
            selectValue(1, age);
            assert.equal(selectedFrame().getAttribute('src'), 'https://cb-network-brainage.shinyapps.io/' + sex + '_' + age + '/');
        }
    }
    console.log('PASS all 10 BrainAGE configurations and incomplete selections');
}

function brainAgeSessionChecks({ advance, count }) {
    const { default: BrainAgeModel, brainAgePages } = require('../src/BrainAge/BrainAgeModel.jsx');
    const ToolSection = require('../src/ToolSection.jsx').default;
    function Section() {
        const { pathname } = useLocation();
        return React.createElement(ToolSection, {
            label: 'BrainAGE Models',
            pages: brainAgePages,
            workspace: BrainAgeModel,
            activeIndex: brainAgePages.findIndex(page => page.path === pathname),
            routePath: pathname,
        });
    }

    mount(Section, brainAgePages[0].path);
    const links = Array.from(root.querySelectorAll('.tool-section-navigation a'));
    const frames = [];
    const configurations = [[0, 'female'], [1, 'male', '56789'], [2, 'female', 'young']];
    const visit = index => act(() => Simulate.click(links[index], { button: 0 }));
    for (const [index, sex, age] of configurations) {
        visit(index);
        assertBrainAgeSelectionReset(brainAgePages[index]);
        assert.equal(root.querySelectorAll('iframe').length, index);
        selectValue(0, sex);
        if (age) selectValue(1, age);
        const frame = selectedFrame();
        act(() => Simulate.load(frame));
        frames.push(frame);
    }
    for (let round = 0; round < 20; round++) {
        for (const [index, sex, age] of configurations) {
            visit(index);
            assertBrainAgeSelectionReset(brainAgePages[index]);
            assert.deepEqual([...root.querySelectorAll('iframe')], frames);
            selectValue(0, sex);
            if (age) selectValue(1, age);
            assert.equal(selectedFrame(), frames[index]);
            assert.deepEqual([...root.querySelectorAll('iframe')], frames);
            assert.equal(root.querySelectorAll('iframe[hidden][aria-hidden="true"]').length, 2);
            assert.equal(count(150), 0);
            assert.equal(root.querySelector('.tool-frame-status [role="status"]'), null);
        }
    }
    advance(60000);
    assert.deepEqual([...root.querySelectorAll('iframe')], [frames[2]]);
    visit(0);
    assertBrainAgeSelectionReset(brainAgePages[0]);
    selectValue(0, 'female');
    assert.notEqual(selectedFrame(), frames[0]);
    assert.equal(selectedFrame().getAttribute('src'), frames[0].getAttribute('src'));
    console.log('PASS 60 BrainAGE tab returns with reset selections, cached sessions, frame order and idle expiry');
}

function sharedCalculatorChecks({ advance, count, setConfirm }) {
    const { default: Workspace, calculatorRouteIndex } = require('../src/CalculatorWorkspace.jsx');
    const { brainAgePages } = require('../src/calculatorCatalog');
    const developmental = '/brainAge_developmental';
    const globalAge = '/brainAge_global';
    const network = '/brainAge_network';
    let history;
    function RoutedWorkspace() {
        history = useHistory();
        const { pathname } = useLocation();
        const index = calculatorRouteIndex(pathname);
        return index === null ? React.createElement('main', null, 'Other page') :
            React.createElement(Workspace, { activeIndex: index });
    }

    assert.equal(calculatorRouteIndex('/model'), -1);
    assert.equal(calculatorRouteIndex('/MODEL/'), -1);
    assert.equal(calculatorRouteIndex(developmental), 0);
    assert.equal(calculatorRouteIndex(globalAge), 1);
    assert.equal(calculatorRouteIndex(network), 2);
    assert.equal(calculatorRouteIndex('/model2'), null);
    assert.equal(calculatorRouteIndex('/faq'), null);

    mount(RoutedWorkspace, '/model');
    const region = root.querySelector('.tool-calculator');
    const visit = route => act(() => history.push(route));
    const assertActive = (frame, label) => {
        assert.equal(root.querySelector('.tool-calculator'), region, 'Family navigation remounted the calculator host');
        assert.equal(selectedFrame(), frame);
        assert.equal(region.getAttribute('aria-label'), label);
        assert.equal(frame.title, label);
        assert.equal(frame.getAttribute('aria-hidden'), null);
        assert.equal(region.querySelector('a'), null);
        assert(root.querySelectorAll('iframe').length <= 3);
        assert(!root.querySelector('iframe[hidden]:not([aria-hidden="true"])'));
    };
    const [,, area] = root.querySelectorAll('.model-options button');
    act(() => Simulate.click(area));
    act(() => Simulate.change(root.querySelector('input[name="male"]'), { target: { checked: true } }));
    advance(150);
    const surface = selectedFrame();
    assert.match(surface.getAttribute('src'), /SA-MALE/);
    act(() => Simulate.load(surface));

    visit(developmental);
    assert.equal(selectedFrame(), null);
    assert(surface.hidden);
    selectValue(0, 'female');
    const dev = selectedFrame();
    act(() => Simulate.load(dev));
    visit(network);
    selectValue(0, 'male');
    selectValue(1, 'old');
    const net = selectedFrame();
    act(() => Simulate.load(net));

    const reopenDevelopmental = () => {
        assertBrainAgeSelectionReset(brainAgePages[0]);
        selectValue(0, 'female');
        assertActive(dev, brainAgePages[0].title);
    };
    const reopenNetwork = () => {
        assertBrainAgeSelectionReset(brainAgePages[2]);
        selectValue(0, 'male');
        assert.equal(selectedFrame(), null, 'Previously selected age carried into a new visit');
        selectValue(1, 'old');
        assertActive(net, brainAgePages[2].title);
    };
    const frames = [surface, dev, net];
    for (let round = 0; round < 40; round++) {
        visit('/model');
        assertActive(surface, 'CentileBrain model calculator');
        assert.equal(root.querySelector('.model-options button[aria-pressed="true"]').textContent, 'Surface Area');
        assert(root.querySelector('input[name="male"]').checked);
        visit(developmental);
        reopenDevelopmental();
        visit(network);
        reopenNetwork();
        assert.deepEqual([...root.querySelectorAll('iframe')], frames, 'Cached documents moved in the DOM');
        assert.equal(count(150), 0);
        assert.equal(count(8000), 0);
        assert.equal(count(16000), 0);
    }
    act(() => history.goBack());
    reopenDevelopmental();
    act(() => history.goForward());
    reopenNetwork();
    visit(network.toUpperCase() + '/?source=test');
    assertActive(net, brainAgePages[2].title);

    // A user may try a new model, abandon its slow startup, and return immediately.
    visit(globalAge);
    selectValue(0, 'female');
    selectValue(1, '1234');
    const abandoned = selectedFrame();
    assert.match(abandoned.getAttribute('src'), /brainAGE-female-1234/);
    visit(network);
    act(() => Simulate.load(abandoned));
    reopenNetwork();

    // Reload only the selected document, not any other cached session.
    const hidden = [...root.querySelectorAll('iframe[hidden]')];
    setConfirm(false);
    act(() => Simulate.click(root.querySelector('.tool-frame-reload')));
    assertActive(net, 'Network BrainAGE calculator');
    setConfirm(true);
    act(() => Simulate.click(root.querySelector('.tool-frame-reload')));
    const restarted = selectedFrame();
    assert.notEqual(restarted, net);
    assert.equal(restarted.getAttribute('src'), net.getAttribute('src'));
    assert.deepEqual([...root.querySelectorAll('iframe[hidden]')], hidden);
    act(() => Simulate.load(restarted));
    advance(60000);
    assert.deepEqual([...root.querySelectorAll('iframe')], [restarted]);
    visit('/model');
    advance(150);
    assert.match(selectedFrame().getAttribute('src'), /SA-MALE/);
    assert.notEqual(selectedFrame(), surface);

    visit('/faq');
    assert.equal(root.querySelectorAll('iframe').length, 0);
    for (const timer of [150, 8000, 16000, 60000]) assert.equal(count(timer), 0);
    visit('/model');
    assert.match(selectedFrame().getAttribute('src'), /SV-FEMALE/);
    console.log('PASS 120 cross-family returns, history, bounded shared sessions, safe reload, expiry and cleanup on leaving calculators');
}

function pendingSessionChecks({ advance, count, elapse }) {
    const ModelPage = require('../src/Model/ModelPage.jsx').default;
    mount(ModelPage, '/model');
    const [volume, thickness, area] = root.querySelectorAll('.model-options button');
    const slowFrame = selectedFrame();
    const choose = button => act(() => Simulate.click(button));
    elapse(9000);
    choose(thickness);
    assert(slowFrame.hidden, 'A meaningful connection should be retained while another model opens');
    advance(150);
    const quickAbandon = selectedFrame();
    elapse(1000);
    choose(volume);
    assert.equal(selectedFrame(), slowFrame);
    assert.equal(root.querySelectorAll('iframe').length, 1, 'Rapid abandoned request was retained');
    assert.equal(count(150), 0);
    assert.equal(root.querySelector('[role="status"]').textContent, 'Still connecting…');
    assert.equal(count(6000), 1, 'Resumed connection must retain its original deadline');
    elapse(6000);
    advance(6000);
    assert.equal(root.querySelector('[role="status"]').textContent, 'No response yet.');
    assert.equal(selectedFrame(), slowFrame);

    choose(area);
    advance(150);
    const areaFrame = selectedFrame();
    assert(slowFrame.hidden);
    act(() => Simulate.load(slowFrame));
    choose(volume);
    assert.equal(selectedFrame(), slowFrame);
    assert(slowFrame.hasAttribute('data-document-loaded'), 'Hidden completion was not recorded');
    act(() => Simulate.load(quickAbandon));
    act(() => Simulate.load(areaFrame));
    assert.equal(selectedFrame(), slowFrame);
    assert.equal(root.querySelector('.tool-frame-status [role="status"]'), null);

    // Retain no more than one hidden pending connection, even under measured churn.
    choose(thickness);
    advance(150);
    const earlier = selectedFrame();
    elapse(3000);
    choose(area);
    advance(150);
    const later = selectedFrame();
    elapse(3000);
    act(() => Simulate.change(root.querySelector('input[name="male"]'), { target: { checked: true } }));
    advance(150);
    const active = selectedFrame();
    assert.equal(root.querySelectorAll('iframe').length, 3);
    assert(!root.contains(earlier));
    assert(later.hidden);
    assert(slowFrame.hidden);
    act(() => Simulate.error(later));
    assert(!root.contains(later), 'A failed hidden connection should release its cache slot');
    assert.equal(selectedFrame(), active);

    elapse(31000);
    act(() => Simulate.change(root.querySelector('input[name="female"]'), { target: { checked: true } }));
    assert(!root.contains(active), 'An abandoned 30-second stall must not be cached');
    advance(150);
    assert.notEqual(selectedFrame(), later);
    choose(volume);
    assert.equal(selectedFrame(), slowFrame);
    assert.equal(count(8000), 0);
    assert.equal(count(16000), 0);
    console.log('PASS interrupted startup reuse, original response deadline, hidden completion, pending-cache limit and stale errors');
}

function preloadSchedulerChecks() {
    const { calculatorCatalog: catalog } = require('../src/calculatorCatalog');
    const {
        advancePreload, nextPreloadWake, recordPreloadEvent, reloadPreload, startSelectedCalculator,
        preloadConcurrency, calculatorSelectionDelay, documentQuietPeriod, preloadDeadline,
    } = require('../src/calculatorPreload');
    assert.equal(catalog.length, 16);
    assert.equal(new Set(catalog.map(entry => entry.url)).size, 16);
    assert.deepEqual(catalog.reduce((groups, entry) => ({
        ...groups, [entry.group]: (groups[entry.group] || 0) + 1,
    }), {}), { normative: 6, developmental: 2, global: 4, network: 4 });
    const expected = [];
    for (const [measure, host] of [['SV', 'centilebrain-app'], ['CT', 'centilebrain-applications'], ['SA', 'centilebrain-app']]) {
        for (const sex of ['FEMALE', 'MALE']) expected.push('https://' + host + '.shinyapps.io/' + measure + '-' + sex + '/');
    }
    for (const sex of ['female', 'male']) {
        expected.push('https://brainage.shinyapps.io/' + sex + '/');
        for (const age of ['1234', '56789']) expected.push('https://cb-brainage.shinyapps.io/brainAGE-' + sex + '-' + age + '/');
        for (const age of ['young', 'old']) expected.push('https://cb-network-brainage.shinyapps.io/' + sex + '_' + age + '/');
    }
    assert.deepEqual(catalog.map(entry => entry.url).sort(), expected.sort());

    let frames = advancePreload([], catalog, catalog[15].url, 0, true);
    assert.equal(frames.length, preloadConcurrency);
    assert.equal(frames[0].url, catalog[15].url);
    assert.equal(new Set(frames.map(frame => frame.origin)).size, preloadConcurrency);
    const unstarted = catalog.find(entry => !frames.some(frame => frame.url === entry.url));
    const selected = startSelectedCalculator(frames, catalog, unstarted.url, calculatorSelectionDelay);
    assert.equal(selected.length, preloadConcurrency + 1);
    assert.equal(selected[preloadConcurrency].url, unstarted.url);
    assert.deepEqual(selected.slice(0, preloadConcurrency), frames);
    assert.equal(startSelectedCalculator(selected, catalog, unstarted.url, 200), selected);
    assert.equal(advancePreload(selected, catalog, '', 200, true), selected);

    const first = frames[0];
    frames = recordPreloadEvent(frames, first, 'document-loaded', 1000);
    const firstWake = 1000 + documentQuietPeriod;
    assert.equal(nextPreloadWake(frames), firstWake, 'The first response should release a slot after only the quiet period');
    const secondLoad = firstWake - 100;
    frames = recordPreloadEvent(frames, first, 'document-loaded', secondLoad);
    frames = advancePreload(frames, catalog, '', firstWake, true);
    assert.equal(frames.length, preloadConcurrency, 'Provider startup refresh must extend settling');
    assert.equal(nextPreloadWake(frames), secondLoad + documentQuietPeriod);
    frames = advancePreload(frames, catalog, '', secondLoad + documentQuietPeriod, true);
    assert.equal(frames.length, preloadConcurrency + 1);
    assert.equal(frames.filter(frame => frame.processed).length, 1);

    // Simulate a large range of completion orders, hard stalls, refreshed
    // startup documents, failures, and intermittent offline periods.
    for (let trial = 0; trial < 120; trial++) {
        let now = 0;
        let previousCompleted = 0;
        let pool = [];
        for (let tick = 0; tick < 180; tick++) {
            const online = (trial + tick) % 9 !== 0;
            const before = pool.map(frame => frame.url);
            const priority = catalog[(trial * 7 + tick) % catalog.length].url;
            pool = advancePreload(pool, catalog, priority, now, online);
            for (const frame of pool) {
                const age = now - frame.startedAt;
                if (frame.processed || age < 1000) continue;
                const scenario = (trial + catalog.findIndex(entry => entry.url === frame.url)) % 5;
                if (scenario === 0 && age < 3000) pool = recordPreloadEvent(pool, frame, 'error', now);
                if (scenario === 1 && frame.state === 'loading') pool = recordPreloadEvent(pool, frame, 'document-loaded', now);
                if (scenario === 2 && age >= 9000) pool = recordPreloadEvent(pool, frame, 'document-loaded', now);
                if (scenario === 3 && age < 11000) pool = recordPreloadEvent(pool, frame, 'document-loaded', now);
                // Scenario 4 never responds.
            }
            pool = advancePreload(pool, catalog, priority, now, online);
            const completed = pool.filter(frame => frame.processed).length;
            assert.deepEqual(pool.slice(0, before.length).map(frame => frame.url), before);
            assert.equal(new Set(pool.map(frame => frame.url)).size, pool.length);
            assert(pool.length <= 16 && pool.length - completed <= preloadConcurrency);
            assert(completed >= previousCompleted);
            previousCompleted = completed;
            if (completed === catalog.length) {
                assert.equal(pool.length, 16);
                break;
            }
            now += 1000;
        }
        assert.equal(pool.filter(frame => frame.processed).length, 16);
        assert.equal(nextPreloadWake(pool), Infinity);
        const original = pool[trial % pool.length];
        const restarted = reloadPreload(pool, original, now);
        assert.equal(restarted.length, pool.length);
        assert.equal(restarted.find(frame => frame.url === original.url).attempt, original.attempt + 1);
        assert.equal(recordPreloadEvent(restarted, original, 'document-loaded', now + 1), restarted);
        assert.deepEqual(restarted.filter(frame => frame.url !== original.url), pool.filter(frame => frame.url !== original.url));
    }
    let stalled = [];
    for (let batch = 0; batch < 7; batch++) stalled = advancePreload(stalled, catalog, '', batch * preloadDeadline, true);
    assert.equal(stalled.length, 16);
    assert(stalled.every(frame => frame.processed && frame.state === 'loading'));
    const late = recordPreloadEvent(stalled, stalled[0], 'document-loaded', 150000);
    assert.equal(late[0].state, 'document-loaded');
    assert.equal(late.filter(frame => frame.processed && frame.state === 'loading').length, 15);
    assert.equal(advancePreload([], catalog, '', 0, false).length, 0);
    console.log('PASS exact 16-app catalogue, 120 preload simulations, immediate selection, quick background recycling and stale retries');
}

function preloadedWorkspaceChecks({ advance, count, elapse, setOnline, setConfirm }) {
    const { calculatorCatalog: catalog, normativeMeasures, normativeUrl, brainAgePages, brainAgeUrl } = require('../src/calculatorCatalog');
    const { default: Workspace, calculatorRouteIndex } = require('../src/CalculatorWorkspace.jsx');
    const { calculatorSelectionDelay, documentQuietPeriod, preloadConcurrency } = require('../src/calculatorPreload');
    let history;
    function RoutedWorkspace() {
        history = useHistory();
        const { pathname } = useLocation();
        const index = calculatorRouteIndex(pathname);
        return React.createElement(React.Fragment, null,
            React.createElement(Workspace, { activeIndex: index, preloadCatalog: catalog }),
            index === null && React.createElement('main', { id: 'other-page' }, pathname));
    }
    const allFrames = () => [...root.querySelectorAll('.tool-calculator-frame iframe')];
    const unprocessedFrames = () => allFrames().filter(frame => !frame.hasAttribute('data-preload-processed'));
    const visit = pathname => act(() => history.push(pathname));
    const originalId = root.id;
    root.id = 'root';
    root.setAttribute('data-opening', '');
    try {
        mount(RoutedWorkspace, '/');
        const outlet = root.querySelector('.calculator-outlet');
        assert(outlet.hidden);
        assert.equal(outlet.getAttribute('aria-hidden'), 'true');
        assert.equal(allFrames().length, 0, 'Calculator requests started before the site opened');
        act(() => {
            root.removeAttribute('data-opening');
            const event = dom.createEvent('Event');
            event.initEvent('centilebrain:preload-start', false, false);
            browser.dispatchEvent(event);
        });
        assert.equal(allFrames().length, preloadConcurrency);
        assert(allFrames().every(frame => frame.hidden && frame.getAttribute('loading') === 'eager'));

        // A late variant can start while all background slots are busy.
        // Rapid filter changes start only the selection that sticks.
        const initial = allFrames();
        visit('/brainAge_network');
        selectValue(0, 'male');
        selectValue(1, 'young');
        selectValue(1, 'old');
        assert.equal(count(calculatorSelectionDelay), 1);
        assert.equal(selectedFrame(), null);
        assert.deepEqual(allFrames(), initial);
        elapse(calculatorSelectionDelay);
        advance(calculatorSelectionDelay);
        const earlySelection = brainAgeUrl(brainAgePages[2], 'male', 'old');
        assert.equal(selectedFrame().getAttribute('src'), earlySelection);
        assert.equal(allFrames().length, preloadConcurrency + 1);
        assert.deepEqual(allFrames().slice(0, preloadConcurrency), initial);
        assert.equal(unprocessedFrames().length, preloadConcurrency + 1);

        setOnline(false);
        for (const frame of allFrames()) act(() => Simulate.load(frame));
        elapse(documentQuietPeriod);
        advance(documentQuietPeriod);
        assert.equal(allFrames().length, preloadConcurrency + 1, 'Offline queue started additional connections');
        assert.equal(unprocessedFrames().length, 0);

        // Selecting a calculator during background preparation prioritises
        // that exact configuration when the queue resumes.
        selectValue(0, 'female');
        const priority = brainAgeUrl(brainAgePages[2], 'female', 'old');
        assert.equal(selectedFrame(), null);
        assert.equal(root.querySelector('.tool-calculator-frame').getAttribute('data-load-state'), 'queued');
        setOnline(true);
        assert.equal(allFrames()[preloadConcurrency + 1].getAttribute('src'), priority);
        assert.equal(selectedFrame().getAttribute('src'), priority);
        visit('/');

        for (let batch = 0; batch < 8; batch++) {
            const unprocessed = unprocessedFrames();
            if (!unprocessed.length) break;
            assert(unprocessed.length <= preloadConcurrency);
            act(() => unprocessed.forEach(frame => Simulate.load(frame)));
            elapse(documentQuietPeriod);
            advance(documentQuietPeriod);
        }
        assert.equal(unprocessedFrames().length, 0);
        assert.equal(allFrames().length, 16);
        const original = allFrames();
        const byUrl = new Map(original.map(frame => [frame.getAttribute('src'), frame]));
        const assertSelected = url => {
            assert.equal(selectedFrame(), byUrl.get(url));
            assert.equal(root.querySelector('.calculator-outlet'), outlet);
            assert.equal(outlet.hidden, false);
            assert.equal(root.querySelectorAll('iframe[hidden][aria-hidden="true"]').length, 15);
            assert.equal(root.querySelector('.tool-calculator a'), null);
            assert(selectedFrame().hasAttribute('data-document-loaded'));
        };
        const developmental = brainAgePages[0];
        visit(developmental.path);
        selectValue(0, 'female');
        assertSelected(brainAgeUrl(developmental, 'female', ''));
        act(() => Simulate.keyDown(root.querySelector('#brainage-sex'), { key: 'ArrowDown' }));
        assert(dom.querySelector('.tool-select-menu [role="listbox"]'));
        visit('/faq');
        assert.equal(dom.querySelector('.tool-select-menu'), null, 'Leaving BrainAGE must close the open dropdown');
        act(() => history.goBack());
        assertBrainAgeSelectionReset(developmental);
        assert.deepEqual(allFrames(), original);

        // Every supported selector must open its already-preloaded document.
        for (let round = 0; round < 8; round++) {
            visit('/model');
            const measures = [...root.querySelectorAll('.model-options button')];
            for (let index = 0; index < measures.length; index++) {
                act(() => Simulate.click(measures[index]));
                for (const sex of ['female', 'male']) {
                    act(() => Simulate.change(root.querySelector('input[name="' + sex + '"]'), { target: { checked: true } }));
                    assertSelected(normativeUrl(normativeMeasures[index], sex));
                }
            }
            for (const model of brainAgePages) {
                visit(model.path);
                assertBrainAgeSelectionReset(model);
                for (const sex of ['female', 'male']) {
                    selectValue(0, sex);
                    if (!model.ages) assertSelected(brainAgeUrl(model, sex, ''));
                    else for (const [age] of model.ages) {
                        selectValue(1, age);
                        assertSelected(brainAgeUrl(model, sex, age));
                    }
                }
            }
            visit('/faq');
            assert(outlet.hidden);
            assert(root.querySelector('#other-page'));
            assert(allFrames().every(frame => frame.hidden && frame.tabIndex === -1));
            assert.deepEqual(allFrames(), original, 'Page navigation moved or remounted a preloaded document');
            assert.equal(count(150), 0);
            assert.equal(count(60000), 0, 'Preloaded sessions should survive ordinary website navigation');
        }

        visit('/model');
        const previous = selectedFrame();
        setConfirm(false);
        act(() => Simulate.click(root.querySelector('.tool-frame-reload')));
        assert.equal(selectedFrame(), previous);
        setConfirm(true);
        act(() => Simulate.click(root.querySelector('.tool-frame-reload')));
        const restarted = selectedFrame();
        assert.notEqual(restarted, previous);
        assert.equal(allFrames().length, 16);
        assert.deepEqual(allFrames().filter(frame => frame !== restarted), original.filter(frame => frame !== previous));
        act(() => Simulate.load(previous));
        assert(!restarted.hasAttribute('data-document-loaded'));
        act(() => Simulate.load(restarted));
        assert(restarted.hasAttribute('data-document-loaded'));
        act(() => { ReactDOM.unmountComponentAtNode(root); });
        assert.equal(allFrames().length, 0);
        for (const delay of [150, 8000, 16000, 60000]) assert.equal(count(delay), 0);
    } finally {
        root.id = originalId;
        root.removeAttribute('data-opening');
    }
    console.log('PASS all 16 preloaded selectors across 128 variant visits, dropdown resets after navigation, load priority and isolated reload');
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

async function contactTransportChecks() {
    const originalXHR = global.XMLHttpRequest;
    const originalForm = global.FormData;
    const requests = [];
    let brokenSend = false;
    global.FormData = class {
        constructor(form) { this.form = form; this.fields = []; }
        append(name, value) { this.fields.push([name, value]); }
    };
    global.XMLHttpRequest = class {
        constructor() { requests.push(this); }
        open(...args) { this.openArgs = args; }
        send(data) {
            this.data = data;
            if (brokenSend) throw new Error('Synthetic blocked send');
        }
    };
    const form = {};
    const send = () => contactTransport('service', 'template', form, 'key');
    try {
        for (const event of ['load', 'error', 'timeout', 'abort']) {
            const delivery = send();
            const request = requests[requests.length - 1];
            assert.deepEqual(request.openArgs, ['POST', 'https://api.emailjs.com/api/v1.0/email/send-form', true]);
            assert.equal(request.timeout, 30000);
            assert.equal(request.data.form, form);
            assert.deepEqual(request.data.fields, [
                ['lib_version', '3.2.0'], ['service_id', 'service'],
                ['template_id', 'template'], ['user_id', 'key'],
            ]);
            request.status = 200;
            request.responseText = 'OK';
            const lateSuccess = request.onload;
            request['on' + event]();
            if (event === 'load') assert.deepEqual(await delivery, { status: 200, text: 'OK' });
            else await assert.rejects(delivery, error => {
                assert.equal(!!error.deliveryUnconfirmed, event === 'timeout' || event === 'abort');
                return true;
            });
            for (const handler of ['onload', 'onerror', 'ontimeout', 'onabort']) assert.equal(request[handler], null);
            lateSuccess();
        }
        const rejected = send();
        const request = requests[requests.length - 1];
        request.status = 422;
        request.responseText = 'Rejected';
        request.onload();
        await assert.rejects(rejected, /delivery failed/);
        brokenSend = true;
        await assert.rejects(send(), /blocked send/);
        assert.equal(requests.length, 6, 'Delivery must never retry automatically');
    } finally {
        global.XMLHttpRequest = originalXHR;
        global.FormData = originalForm;
    }
    console.log('PASS bounded contact transport, unchanged multipart fields, timeout/abort, late success, rejection and no automatic resend');
}

async function contactChecks() {
    const Contact = require('../src/Contact/ContactPage.jsx').default;
    mount(Contact, '/contact');
    const form = root.querySelector('form');
    const fields = form.elements;
    for (const name of ['firstName', 'lastName', 'email', 'company', 'message']) {
        const field = form.querySelector('[name="' + name + '"]');
        assert(field.id, name + ' is missing its accessible label target');
        const label = form.querySelector('label[for="' + field.id + '"]');
        assert(label && label.textContent.trim(), name + ' has no associated label');
        assert.equal(dom.querySelectorAll('[id="' + field.id + '"]').length, 1,
            name + ' must have a unique label target');
    }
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
    assert.equal(form.querySelector('button[type="submit"]').getAttribute('aria-busy'), 'true');
    assert(form.querySelector('button[type="submit"] .site-loading-mark'));
    await act(async () => { messages[0].reject(new Error('Simulated delivery failure')); });
    assert.equal(fields.message.value, 'Synthetic contact message');
    assert.equal(fields.terms.checked, true);
    assert.match(root.textContent, /Failed to send email/);
    act(() => Simulate.submit(form));
    assert.equal(messages.length, 2);
    await act(async () => { messages[1].reject({ deliveryUnconfirmed: true }); });
    assert.match(root.textContent, /Delivery could not be confirmed/);
    assert.equal(fields.message.value, 'Synthetic contact message');
    assert.equal(fields.terms.checked, true);
    assert.equal(form.querySelector('button[type="submit"]').disabled, false);
    assert.equal(messages.length, 2, 'Timeout caused an automatic resend');
    act(() => Simulate.submit(form));
    await act(async () => { messages[2].resolve(); });
    assert.match(root.textContent, /Email sent successfully/);
    assert.equal(fields.message.value, '');
    assert.equal(fields.terms.checked, false);
    assert.equal(form.querySelector('button[type="submit"]').disabled, false);
    assert.equal(form.querySelector('button[type="submit"] .site-loading-mark'), null);
    console.log('PASS malformed email, duplicate submit, failed delivery retention, and successful reset');
}

async function run() {
    try {
        homepageSlideChecks();
        navigationScrollChecks();
        homepageMapChecks();
        slidePointerChecks();
        homepageArtworkSweepChecks();
        routeMotionChecks();
        sectionNavigationChecks();
        tutorialNavigationChecks();
        pageArrivalChecks();
        faqChecks();
        publicationChecks();
        teamPageChecks();
        withCalculatorTimers(calculatorChecks);
        withCalculatorTimers(loadingChecks);
        regressionImageBufferChecks();
        startupBufferChecks();
        await dropdownChecks();
        await dropdownEdgeChecks();
        brainAgeChecks();
        withCalculatorTimers(brainAgeSessionChecks);
        withCalculatorTimers(sharedCalculatorChecks);
        withCalculatorTimers(pendingSessionChecks);
        preloadSchedulerChecks();
        withCalculatorTimers(preloadedWorkspaceChecks);
        curveChecks();
        await referencePageChecks();
        await curveViewerLoadingChecks();
        await curveViewerCompatibilityChecks();
        contactCleanupChecks();
        await contactTransportChecks();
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
