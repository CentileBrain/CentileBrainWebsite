import React from 'react';
import { Link } from 'react-router-dom';

import Header from './Home/Header';
import RouteMotion from './RouteMotion';

export function ToolSectionNavigation({ label, pages, activeIndex }) {
    return (
        <nav
            className="tool-section-navigation"
            aria-label={label}
            data-section-count={pages.length}
            style={{
                '--section-count': pages.length,
                '--section-active': activeIndex,
            }}
        >
            {pages.map((page, index) => (
                <Link
                    key={page.path}
                    to={page.path}
                    aria-current={index === activeIndex ? 'page' : undefined}
                >
                    {page.label}
                </Link>
            ))}
        </nav>
    );
}

export default function ToolSection({
    label,
    pages,
    activeIndex,
    routePath,
    pageArrival,
    workspace,
}) {
    const Page = workspace || pages[activeIndex].component;

    return (
        <div className="tool-page">
            <Header />
            <ToolSectionNavigation
                label={label}
                pages={pages}
                activeIndex={activeIndex}
            />
            <RouteMotion
                key={workspace ? label : routePath}
                pageArrival={pageArrival}
            >
                <Page activeIndex={activeIndex} />
            </RouteMotion>
        </div>
    );
}
