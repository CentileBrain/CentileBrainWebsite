import React, { useEffect, useState } from 'react';

import {
    advancePreload,
    calculatorSelectionDelay,
    nextPreloadWake,
    recordPreloadEvent,
    reloadPreload,
    startSelectedCalculator,
} from './calculatorPreload';
import CalculatorSurface from './CalculatorSurface';

function canStart() {
    const root = document.getElementById('root');
    return !root || !root.hasAttribute('data-opening');
}

export default function PreloadedCalculatorFrame({
    catalog,
    url,
    title,
    emptyMessage,
}) {
    const [enabled, setEnabled] = useState(canStart);
    const [online, setOnline] = useState(() => navigator.onLine !== false);
    const [frames, setFrames] = useState([]);
    const selectedStarted = frames.some(frame => frame.url === url);

    useEffect(() => {
        const start = () => setEnabled(canStart());
        const updateConnection = () => setOnline(navigator.onLine !== false);
        window.addEventListener('centilebrain:preload-start', start);
        window.addEventListener('online', updateConnection);
        window.addEventListener('offline', updateConnection);
        start();
        return () => {
            window.removeEventListener('centilebrain:preload-start', start);
            window.removeEventListener('online', updateConnection);
            window.removeEventListener('offline', updateConnection);
        };
    }, []);

    useEffect(() => {
        if (!enabled) return;
        for (const origin of new Set(catalog.map(entry => entry.origin))) {
            if (
                !document.head.querySelector(
                    'link[rel="preconnect"][href="' + origin + '"]'
                )
            ) {
                const hint = document.createElement('link');
                hint.rel = 'preconnect';
                hint.href = origin;
                document.head.appendChild(hint);
            }
        }
    }, [enabled, catalog]);

    useEffect(() => {
        if (enabled)
            setFrames(current =>
                advancePreload(current, catalog, url, Date.now(), online)
            );
    }, [enabled, catalog, url, online]);

    useEffect(() => {
        if (!enabled || !online || !url || selectedStarted) return undefined;

        // Let rapid changes to the filters settle before starting a session.
        // The final selection can open even while background loads are pending.
        const timer = setTimeout(
            () =>
                setFrames(current =>
                    startSelectedCalculator(current, catalog, url, Date.now())
                ),
            calculatorSelectionDelay
        );
        return () => clearTimeout(timer);
    }, [enabled, catalog, url, online, selectedStarted]);

    useEffect(() => {
        if (!enabled) return undefined;
        const wake = nextPreloadWake(frames);
        if (!Number.isFinite(wake)) return undefined;
        const timer = setTimeout(
            () =>
                setFrames(current =>
                    advancePreload(current, catalog, url, Date.now(), online)
                ),
            Math.max(0, wake - Date.now())
        );
        return () => clearTimeout(timer);
    }, [enabled, frames, catalog, url, online]);

    function finish(frame, state) {
        setFrames(current => {
            const now = Date.now();
            return advancePreload(
                recordPreloadEvent(current, frame, state, now),
                catalog,
                url,
                now,
                online
            );
        });
    }

    function restart(frame) {
        setFrames(current => {
            const now = Date.now();
            return advancePreload(
                reloadPreload(current, frame, now),
                catalog,
                url,
                now,
                online
            );
        });
    }

    return (
        <CalculatorSurface
            url={url}
            title={title}
            emptyMessage={emptyMessage}
            frames={frames}
            queued
            finish={finish}
            restart={restart}
        />
    );
}
