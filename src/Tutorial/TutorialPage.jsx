import './tutorial.css';

import React from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import Tutorial1Html from './Tutorial_1_html';

export default function TutorialPage() {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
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
            <main className="tool-workspace">
                <article className="tool-panel tool-document site-tutorial-document site-enter">
                    <h1 className="tool-heading">
                        Model Generation and Application for Subcortical Volume
                    </h1>
                    <Tutorial1Html />
                </article>
            </main>
        </div>
    );
}
