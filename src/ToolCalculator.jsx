import React, { useEffect, useState } from 'react';

import { calculatorSelectionDelay } from './calculatorPreload';
import CalculatorSurface from './CalculatorSurface';
import PreloadedCalculatorFrame from './PreloadedCalculatorFrame';

const recentFrameLifetime = 60000;
const recentFrameLimit = 2;
const retainPendingAfter = 2000;
const retainPendingUntil = 30000;

function newFrame(url, attempt = 0) {
    return { url, attempt, state: 'loading', startedAt: Date.now() };
}

function recentFrames(selection, url) {
    const now = Date.now();
    // A blank selection can keep the previously active frame as well as the recent ones.
    const limit = url ? recentFrameLimit : recentFrameLimit + 1;
    let keptPending = false;
    return Array.from(new Set([selection.url, ...selection.recent]))
        .filter(candidate => {
            const frame =
                candidate !== url &&
                selection.frames.find(item => item.url === candidate);
            if (!frame) return false;
            if (frame.state === 'document-loaded') return true;
            // Retain at most one meaningful in-progress connection, never a rapid abandoned choice.
            const age = now - frame.startedAt;
            if (
                frame.state === 'loading' &&
                !keptPending &&
                age >= retainPendingAfter &&
                age < retainPendingUntil
            ) {
                keptPending = true;
                return true;
            }
            return false;
        })
        .slice(0, limit);
}

function CalculatorFrame({ url, title, emptyMessage }) {
    const [selection, setSelection] = useState(() => ({
        url,
        frames: url ? [newFrame(url)] : [],
        recent: [],
    }));
    if (selection.url !== url) {
        const recent = recentFrames(selection, url);
        // Keep DOM order stable. Moving a previously opened iframe can restart its session.
        const frames = selection.frames.filter(
            frame => frame.url === url || recent.includes(frame.url)
        );
        if (url && !selection.url && !frames.some(frame => frame.url === url))
            frames.push(newFrame(url));
        setSelection({ url, frames, recent });
    }

    const current = selection.frames.find(frame => frame.url === url);
    const attached = Boolean(current);
    const hasRecent = selection.recent.length > 0;

    useEffect(() => {
        if (!url || attached) return undefined;

        // A second selection often follows the first, such as changing both measure and sex.
        const timer = setTimeout(() => {
            setSelection(selected => {
                if (
                    selected.url !== url ||
                    selected.frames.some(frame => frame.url === url)
                )
                    return selected;
                return { ...selected, frames: [...selected.frames, newFrame(url)] };
            });
        }, calculatorSelectionDelay);
        return () => clearTimeout(timer);
    }, [attached, url]);

    useEffect(() => {
        if (!hasRecent) return undefined;

        const timer = setTimeout(() => {
            setSelection(selected =>
                selected.url === url
                    ? {
                          ...selected,
                          frames: selected.frames.filter(frame => frame.url === url),
                          recent: [],
                      }
                    : selected
            );
        }, recentFrameLifetime);
        return () => clearTimeout(timer);
    }, [hasRecent, url]);

    function finish(frame, nextState) {
        if (frame.state !== 'loading') return;
        setSelection(selected => {
            if (!selected.frames.includes(frame)) return selected;
            if (nextState === 'error' && selected.url !== frame.url) {
                return {
                    ...selected,
                    frames: selected.frames.filter(item => item !== frame),
                    recent: selected.recent.filter(
                        candidate => candidate !== frame.url
                    ),
                };
            }
            return {
                ...selected,
                frames: selected.frames.map(item =>
                    item === frame ? { ...frame, state: nextState } : item
                ),
            };
        });
    }

    function restart(previousFrame) {
        setSelection(selected => {
            if (selected.url !== url) return selected;
            const previous = selected.frames.find(frame => frame.url === url);
            if (previous !== previousFrame) return selected;
            const frames = previous
                ? selected.frames.map(frame =>
                      frame === previous ? newFrame(url, frame.attempt + 1) : frame
                  )
                : [...selected.frames, newFrame(url)];
            return { ...selected, frames };
        });
    }

    return (
        <CalculatorSurface
            url={url}
            title={title}
            emptyMessage={emptyMessage}
            frames={selection.frames}
            finish={finish}
            restart={restart}
        />
    );
}

export default function ToolCalculator({
    url,
    title,
    emptyMessage,
    preconnect,
    preloadCatalog,
}) {
    useEffect(() => {
        if (
            preconnect &&
            !document.head.querySelector(
                'link[rel="preconnect"][href="' + preconnect + '"]'
            )
        ) {
            const hint = document.createElement('link');
            hint.rel = 'preconnect';
            hint.href = preconnect;
            document.head.appendChild(hint);
        }
    }, [preconnect]);

    return (
        <section
            className="tool-panel tool-calculator site-hover-card"
            aria-label={title}
        >
            {preloadCatalog ? (
                <PreloadedCalculatorFrame
                    catalog={preloadCatalog}
                    url={url}
                    title={title}
                    emptyMessage={emptyMessage}
                />
            ) : (
                <CalculatorFrame
                    url={url}
                    title={title}
                    emptyMessage={emptyMessage}
                />
            )}
        </section>
    );
}
