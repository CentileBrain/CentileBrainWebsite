import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

function scrollRoots() {
    return Array.from(
        new Set([document.scrollingElement, document.documentElement, document.body])
    ).filter(Boolean);
}

function suspendScrollEffects() {
    const roots = scrollRoots();
    const properties = ['scroll-behavior', 'scroll-snap-type', 'overflow-anchor'];
    const previous = roots.map(root =>
        properties.map(name => [
            name,
            root.style.getPropertyValue(name),
            root.style.getPropertyPriority(name),
        ])
    );

    for (const root of roots) {
        root.style.setProperty('scroll-behavior', 'auto', 'important');
        root.style.setProperty('scroll-snap-type', 'none', 'important');
        root.style.setProperty('overflow-anchor', 'none', 'important');
    }
    return () => {
        roots.forEach((root, index) => {
            for (const [name, value, priority] of previous[index]) {
                if (value) root.style.setProperty(name, value, priority);
                else root.style.removeProperty(name);
            }
        });
    };
}

function scrollPositionToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    for (const root of scrollRoots()) {
        if (root.scrollTop) root.scrollTop = 0;
        if (root.scrollLeft) root.scrollLeft = 0;
    }
}

export function resetPageScroll() {
    const restore = suspendScrollEffects();
    try {
        scrollPositionToTop();
    } finally {
        restore();
    }
}

export function settlePageScroll() {
    // Late document readiness belongs to the current navigation, not a new reset.
    window.dispatchEvent(new window.Event('site:page-ready'));
}

export default function ScrollToTop() {
    const location = useLocation();
    useLayoutEffect(() => {
        const history = window.history;
        const previous = history.scrollRestoration;
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        return () => {
            if ('scrollRestoration' in history) history.scrollRestoration = previous;
        };
    }, []);

    useLayoutEffect(() => {
        let frame;
        let deadline;
        let restoreEffects;
        let guarding = false;
        const inputs = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
        const release = () => {
            guarding = false;
            window.clearTimeout(deadline);
            window.cancelAnimationFrame(frame);
            window.removeEventListener('scroll', keepAtTop, true);
            for (const type of inputs)
                document.removeEventListener(type, release, true);
            if (restoreEffects) restoreEffects();
            restoreEffects = undefined;
        };
        const keepAtTop = () => {
            if (
                guarding &&
                (window.scrollY ||
                    window.scrollX ||
                    document.documentElement.scrollTop ||
                    document.documentElement.scrollLeft ||
                    document.body.scrollTop ||
                    document.body.scrollLeft)
            )
                scrollPositionToTop();
        };
        const reset = () => {
            release();
            // Keep snap/anchoring disabled through the navigation, rather than
            // restoring them between frames and letting the browser scroll again.
            restoreEffects = suspendScrollEffects();
            guarding = true;
            window.addEventListener('scroll', keepAtTop, true);
            for (const type of inputs)
                document.addEventListener(type, release, {
                    capture: true,
                    passive: true,
                });
            // Catch late native restoration/layout shifts without trapping user scrolling.
            deadline = window.setTimeout(release, 1000);
            scrollPositionToTop();
            // Native hash navigation and homepage snap layout finish after React commits.
            frame = window.requestAnimationFrame(() => {
                keepAtTop();
                frame = window.requestAnimationFrame(() => {
                    frame = undefined;
                    keepAtTop();
                });
            });
        };
        const sameDestination = event => {
            if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            )
                return;
            let link = event.target;
            while (link && link.nodeName !== 'A') link = link.parentElement;
            if (!link || !link.hasAttribute('href') || link.hasAttribute('download'))
                return;
            if (link.target && link.target !== '_self') return;
            if (
                link.origin === window.location.origin &&
                link.pathname === window.location.pathname &&
                link.search === window.location.search &&
                link.hash.indexOf('#/') === 0 &&
                link.hash === window.location.hash
            )
                reset();
        };
        const restore = event => {
            if (event.persisted) reset();
        };
        const nativeNavigation = () => {
            // HashRouter already armed the guard for this same navigation.
            if (guarding) keepAtTop();
            else reset();
        };
        reset();
        // Compare before Link/HashRouter changes the URL during bubbling.
        document.addEventListener('click', sameDestination, true);
        window.addEventListener('hashchange', nativeNavigation);
        window.addEventListener('site:page-ready', keepAtTop);
        window.addEventListener('pageshow', restore);
        return () => {
            release();
            document.removeEventListener('click', sameDestination, true);
            window.removeEventListener('hashchange', nativeNavigation);
            window.removeEventListener('site:page-ready', keepAtTop);
            window.removeEventListener('pageshow', restore);
        };
    }, [location]);
    return null;
}
