import React, { useEffect, useRef, useState } from 'react';

export function useLoadState() {
    const ref = useRef(null);
    const [state, setState] = useState('loading');

    function onLoadEvent(event) {
        if (ref.current && event.currentTarget === ref.current) {
            setState(event.type === 'load' ? 'ready' : 'error');
        }
    }

    return { state, ref, onLoadEvent };
}

export function useSlowLoad(pending) {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        if (!pending) {
            setSlow(false);
            return;
        }
        const timer = setTimeout(() => setSlow(true), 8000);
        return () => clearTimeout(timer);
    }, [pending]);

    return pending && slow;
}

export function LoadingMark() {
    return (
        <span className="site-loading-mark" aria-hidden="true">
            <span />
        </span>
    );
}

export default function LoadingBuffer({
    message,
    pending = true,
    skeleton = false,
    children,
}) {
    return (
        <div className="site-loading" data-pending={pending ? '' : undefined}>
            <div className="site-loading-message">
                {pending && <LoadingMark />}
                <span role="status">{message}</span>
            </div>
            {pending && skeleton && (
                <div className="site-loading-lines" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            )}
            {children}
        </div>
    );
}
