/* eslint-disable */
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Home/Header';
import LoadingBuffer, { useSlowLoad } from './LoadingBuffer';
import TutorialNavigation from './Tutorial/TutorialNavigation';

// Reuse resolved lazy types so cached visits do not flash the loading surface.
const pageTypes = new WeakMap();
function createPageType(page) {
    const Page = React.lazy(() =>
        page().catch(error => {
            if (pageTypes.get(page) === Page) pageTypes.delete(page);
            throw error;
        })
    );
    pageTypes.set(page, Page);
    return Page;
}

// Load the script before require.ensure so Webpack 1 never caches a failed request.
// The successful script registers the chunk with both production and development runtimes.
export function referencePage(chunk, load) {
    let pending;
    return () => {
        if (pending) return pending;
        pending = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const main = document.getElementById('site-main-bundle');
            const base = main ? main.src.split(/[?#]/)[0].replace(/[^/]*$/, '') : '';
            let settled = false;
            const finish = (error, page) => {
                if (settled) return;
                let component;
                if (!error) {
                    try {
                        component = page.default || page;
                    } catch (cause) {
                        error = cause;
                    }
                }
                settled = true;
                window.clearTimeout(timer);
                script.onload = script.onerror = null;
                if (script.parentNode) script.parentNode.removeChild(script);
                if (error) reject(error);
                else resolve({ default: component });
            };
            const timer = window.setTimeout(
                () => finish(new Error('Page download timed out')),
                15000
            );
            script.async = true;
            script.charset = 'utf-8';
            script.src = base + chunk + '.js';
            script.onerror = () => finish(new Error('Page download failed'));
            script.onload = () => {
                if (settled) return;
                try {
                    load(page => finish(null, page));
                } catch (error) {
                    finish(error);
                }
            };
            try {
                document.head.appendChild(script);
            } catch (error) {
                finish(error);
            }
        }).catch(error => {
            pending = null;
            throw error;
        });
        return pending;
    };
}

function ReferenceFallback({ failed, retry, embedded }) {
    const slow = useSlowLoad(!failed);
    const tutorial = /^\/tutorial(?:[234])?(?:\/|$)/i.test(useLocation().pathname);
    const content = (
        <main className="tool-workspace">
            <div className="tool-panel site-reference-loading">
                <LoadingBuffer
                    message={
                        failed
                            ? 'Unable to open this page.'
                            : slow
                            ? 'This page is taking longer than usual.'
                            : 'Opening page…'
                    }
                    pending={!failed && !slow}
                    skeleton
                >
                    {failed && (
                        <button type="button" onClick={retry}>
                            Retry
                        </button>
                    )}
                </LoadingBuffer>
            </div>
        </main>
    );
    if (embedded) return content;
    return (
        <div className={tutorial ? 'tool-page site-tutorial-page' : 'tool-page'}>
            <Header />
            {tutorial && <TutorialNavigation />}
            {content}
        </div>
    );
}

class ReferenceBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { failed: false };
    }

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? (
            <ReferenceFallback
                failed
                retry={this.props.retry}
                embedded={this.props.embedded}
            />
        ) : (
            this.props.children
        );
    }
}

export default function ReferencePage({ page, embedded }) {
    const [attempt, setAttempt] = useState(() => ({
        Page: pageTypes.get(page) || createPageType(page),
        id: 0,
    }));
    const retry = () =>
        setAttempt(current => ({ Page: createPageType(page), id: current.id + 1 }));
    const Page = attempt.Page;
    return (
        <ReferenceBoundary key={attempt.id} retry={retry} embedded={embedded}>
            <React.Suspense fallback={<ReferenceFallback embedded={embedded} />}>
                <Page />
            </React.Suspense>
        </ReferenceBoundary>
    );
}
