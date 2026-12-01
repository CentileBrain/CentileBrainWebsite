import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function resetPageScroll() {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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
        const reset = () => {
            window.cancelAnimationFrame(frame);
            resetPageScroll();
            // Native hash navigation and homepage snap layout finish after React commits.
            frame = window.requestAnimationFrame(() => {
                resetPageScroll();
                frame = window.requestAnimationFrame(resetPageScroll);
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
        reset();
        document.addEventListener('click', sameDestination);
        window.addEventListener('hashchange', reset);
        return () => {
            window.cancelAnimationFrame(frame);
            document.removeEventListener('click', sameDestination);
            window.removeEventListener('hashchange', reset);
        };
    }, [location]);
    return null;
}
