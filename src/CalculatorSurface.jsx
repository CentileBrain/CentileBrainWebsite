import React, { useRef } from 'react';

import CalculatorStatus from './CalculatorStatus';

export default function CalculatorSurface({
    url,
    title,
    emptyMessage,
    frames,
    queued,
    finish,
    restart,
}) {
    const current = frames.find(frame => frame.url === url);
    const state = current ? current.state : queued ? 'queued' : 'loading';
    const panel = useRef(null);
    const status = useRef(null);
    const restarting = useRef(null);

    function onLoad(frame, element) {
        if (frame === current) {
            if (status.current && status.current.contains(document.activeElement)) {
                panel.current.focus({ preventScroll: true });
            }
            // Shiny can navigate from a startup page to the form inside the same iframe.
            // Replay the reveal without replacing the iframe or restarting its session.
            if (frame.state === 'document-loaded' && element.getAnimations) {
                const reveal = element
                    .getAnimations()
                    .find(
                        animation => animation.animationName === 'calculator-reveal'
                    );
                if (reveal) {
                    reveal.currentTime = 0;
                    reveal.play();
                }
            }
        }
        finish(frame, 'document-loaded');
    }

    function retry(event) {
        // Even a pending cross-origin document may already have shown its form.
        // Restarting must never silently discard the user's work.
        if (current && restarting.current === current) return;
        if (
            current &&
            !window.confirm(
                'Reload this calculator? Any inputs or results in this session will be cleared.'
            )
        )
            return;
        restarting.current = current || null;
        if (document.activeElement === event.currentTarget)
            panel.current.focus({ preventScroll: true });
        restart(current);
    }

    return (
        <React.Fragment>
            {!url && <p className="tool-empty">{emptyMessage}</p>}
            <div
                className="tool-calculator-frame"
                data-load-state={url ? state : undefined}
                hidden={!url}
                ref={panel}
                role="group"
                aria-label={title}
                tabIndex={-1}
            >
                {url && (
                    <CalculatorStatus
                        key={url + ':' + (current ? current.attempt : 0)}
                        statusRef={status}
                        state={state}
                        startedAt={current && current.startedAt}
                        retry={retry}
                        url={url}
                    />
                )}
                {frames.map(frame => {
                    const active = frame === current;
                    // A first document can be Shiny's startup page. Do not
                    // interpret it as a verified ready/calculation state.
                    return (
                        <iframe
                            key={frame.url + ':' + frame.attempt}
                            title={active ? title : frame.title || title}
                            loading="eager"
                            src={frame.url}
                            width="100%"
                            height="1000"
                            hidden={!active}
                            aria-hidden={active ? undefined : true}
                            tabIndex={active ? undefined : -1}
                            data-document-loaded={
                                active && frame.state === 'document-loaded'
                                    ? ''
                                    : undefined
                            }
                            data-preload-processed={frame.processed ? '' : undefined}
                            onLoad={event => onLoad(frame, event.currentTarget)}
                            onError={() => finish(frame, 'error')}
                            allowFullScreen
                        />
                    );
                })}
                {state === 'document-loaded' && (
                    <button
                        className="tool-frame-reload"
                        type="button"
                        onClick={retry}
                    >
                        Reload calculator
                    </button>
                )}
            </div>
        </React.Fragment>
    );
}
