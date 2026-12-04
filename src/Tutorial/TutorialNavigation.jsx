import React, { useLayoutEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

function positionIndicator(nav) {
    if (!nav) return;
    const selected = nav.querySelector('a[aria-current="page"]');
    if (!selected) {
        nav.removeAttribute('data-indicator-ready');
        return;
    }
    const bounds = nav.getBoundingClientRect();
    const target = selected.getBoundingClientRect();
    const values = {
        x: target.left - bounds.left - nav.clientLeft + nav.scrollLeft,
        y: target.top - bounds.top - nav.clientTop + nav.scrollTop,
        width: target.width,
        height: target.height,
    };
    for (const name of Object.keys(values)) {
        const property = '--tutorial-indicator-' + name;
        const value = values[name] + 'px';
        if (nav.style.getPropertyValue(property) !== value)
            nav.style.setProperty(property, value);
    }
    if (!nav.hasAttribute('data-indicator-ready')) {
        // Establish the first position before enabling subsequent transitions.
        nav.getBoundingClientRect();
        nav.setAttribute('data-indicator-ready', '');
    }
}

export default function TutorialNavigation() {
    const nav = useRef(null);
    const location = useLocation();
    useLayoutEffect(() => positionIndicator(nav.current), [location.pathname]);
    useLayoutEffect(() => {
        const update = () => positionIndicator(nav.current);
        if (window.ResizeObserver) {
            const observer = new window.ResizeObserver(update);
            observer.observe(nav.current);
            return () => observer.disconnect();
        }
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    return (
        <nav
            ref={nav}
            className="tutorialNav tool-navigation site-tutorial-navigation site-enter"
            style={{ '--motion-order': 1 }}
            aria-label="Tutorial topics"
        >
            <NavLink exact to="/tutorial" className="tutorial1">
                <span>Subcortical Volume</span>
            </NavLink>
            <NavLink exact to="/tutorial2" className="tutorial2">
                <span>Cortical Thickness</span>
            </NavLink>
            <NavLink exact to="/tutorial3" className="tutorial3">
                <span>Surface area</span>
            </NavLink>
            <NavLink exact to="/tutorial4" className="tutorial4">
                <span>brainAGE</span>
            </NavLink>
        </nav>
    );
}
