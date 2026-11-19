import React, { useEffect, useState } from 'react';

const slowLoadDelay = 8000;

function CalculatorFrame({ url, title }) {
    const [loadState, setLoadState] = useState('loading');
    const [attempt, setAttempt] = useState(0);
    const slow = loadState === 'slow';

    useEffect(() => {
        if (loadState === 'loading') {
            const timer = setTimeout(() => setLoadState('slow'), slowLoadDelay);
            return () => clearTimeout(timer);
        }
    }, [attempt, loadState]);

    function retry() {
        setLoadState('loading');
        setAttempt(current => current + 1);
    }

    return (
        <React.Fragment>
            <div className="tool-frame-tools">
                <a href={url} target="_blank" rel="noopener noreferrer">
                    Open calculator in a new tab
                </a>
            </div>
            <div className="tool-calculator-frame">
                <iframe
                    key={attempt}
                    src={url}
                    title={title}
                    width="100%"
                    height="1000"
                    loading="eager"
                    onLoad={() => setLoadState('loaded')}
                    allowFullScreen
                />
                {loadState !== 'loaded' && (
                    <div className="tool-frame-status">
                        <span role="status">
                            {slow ? 'The calculator is taking longer than usual.' : 'Opening calculator…'}
                        </span>
                        {slow && <button type="button" onClick={retry}>Retry</button>}
                    </div>
                )}
            </div>
        </React.Fragment>
    );
}

export default function ToolCalculator({ url, title, emptyMessage, preconnect }) {
    useEffect(() => {
        if (preconnect && !document.head.querySelector('link[rel="preconnect"][href="' + preconnect + '"]')) {
            const hint = document.createElement('link');
            hint.rel = 'preconnect';
            hint.href = preconnect;
            document.head.appendChild(hint);
        }
    }, [preconnect]);

    return (
        <section className="tool-panel tool-calculator" aria-label={title}>
            {url ? (
                <CalculatorFrame key={url} url={url} title={title} />
            ) : (
                <p className="tool-empty">{emptyMessage}</p>
            )}
        </section>
    );
}
