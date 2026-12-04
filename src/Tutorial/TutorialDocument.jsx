import React, { useLayoutEffect } from 'react';

import { settlePageScroll } from '../ScrollToTop';

export default function TutorialDocument({ title, children }) {
    // Cold reference downloads can finish after the route's initial reset.
    useLayoutEffect(settlePageScroll, []);
    return (
        <main className="tool-workspace">
            <article className="tool-panel tool-document site-tutorial-document">
                <h1 className="tool-heading">{title}</h1>
                {children}
            </article>
        </main>
    );
}
