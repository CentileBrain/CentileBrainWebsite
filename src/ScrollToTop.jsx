import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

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
        const reset = () =>
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        reset();
        // Reapply after the browser resolves layout and removes homepage snap points.
        const frame = window.requestAnimationFrame(reset);
        return () => window.cancelAnimationFrame(frame);
    }, [location]);
    return null;
}
