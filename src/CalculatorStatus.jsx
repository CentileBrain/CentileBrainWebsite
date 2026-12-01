import React, { useEffect, useRef, useState } from 'react';

import { LoadingMark } from './LoadingBuffer';

const slowConnection = 8000;
const connectionDeadline = 16000;

function connectionPhase(elapsed) {
    return elapsed >= connectionDeadline ? 2 : elapsed >= slowConnection ? 1 : 0;
}

function useConnectionPhase(pending, startedAt) {
    const initial = useRef(Date.now());
    const start = startedAt === undefined ? initial.current : startedAt;
    const [phase, setPhase] = useState(() => connectionPhase(Date.now() - start));
    useEffect(() => {
        if (!pending) return undefined;
        const elapsed = Math.max(0, Date.now() - start);
        setPhase(connectionPhase(elapsed));
        const warning =
            elapsed < slowConnection
                ? setTimeout(
                      () => setPhase(value => Math.max(value, 1)),
                      slowConnection - elapsed
                  )
                : null;
        const overdue =
            elapsed < connectionDeadline
                ? setTimeout(() => setPhase(2), connectionDeadline - elapsed)
                : null;
        return () => {
            clearTimeout(warning);
            clearTimeout(overdue);
        };
    }, [pending, start]);
    return phase;
}

export default function CalculatorStatus({
    state,
    startedAt,
    retry,
    statusRef,
    url,
}) {
    const pending = state === 'loading';
    const queued = state === 'queued';
    const loaded = state === 'document-loaded';
    const phase = useConnectionPhase(pending, startedAt);
    const [online, setOnline] = useState(() => navigator.onLine !== false);

    useEffect(() => {
        const update = () => setOnline(navigator.onLine !== false);
        window.addEventListener('online', update);
        window.addEventListener('offline', update);
        return () => {
            window.removeEventListener('online', update);
            window.removeEventListener('offline', update);
        };
    }, []);

    const waiting = online && (queued || ((pending || loaded) && phase === 0));
    const canRetry = !loaded && !waiting && !queued;
    const canOpenDirectly = canRetry && online && (phase === 2 || state === 'error');
    let message = 'Opening calculator…';
    if (!online) message = 'Offline. Reconnect first.';
    else if (queued) message = 'Preparing calculator…';
    else if (state === 'error') message = 'Unable to connect.';
    else if (phase === 2) message = 'No response yet.';
    else if (phase === 1) message = 'Still connecting…';

    return (
        <div
            className="tool-frame-status"
            ref={statusRef}
            aria-hidden={loaded ? true : undefined}
        >
            <span
                role={loaded ? undefined : 'status'}
                data-pending={waiting && !loaded ? '' : undefined}
            >
                {waiting && <LoadingMark />}
                {message}
            </span>
            {canRetry && (
                <button type="button" onClick={retry} disabled={!online}>
                    Retry
                </button>
            )}
            {canOpenDirectly && (
                <a href={url} target="_blank" rel="noopener noreferrer">
                    Open calculator in a new tab
                </a>
            )}
        </div>
    );
}
