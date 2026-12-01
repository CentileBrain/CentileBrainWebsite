import React, { useLayoutEffect } from 'react';
import { NavLink } from 'react-router-dom';

import { resetPageScroll } from '../ScrollToTop';

export default function TutorialNavigation() {
    // A cold lazy page can finish after the route's initial scroll reset.
    useLayoutEffect(resetPageScroll, []);
    return (
        <nav
            className="tutorialNav tool-navigation site-tutorial-navigation"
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
