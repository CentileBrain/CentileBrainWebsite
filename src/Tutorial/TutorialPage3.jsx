import './tutorial.css';

import React from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import Tutorial3Html from './Tutorial_3_html';

export default function TutorialPage3() {
    return (
        <div className="tool-page">
            <Header />
            <nav className="tutorialNav tool-navigation">
                <NavLink
                    exact
                    to="/tutorial"
                    className="tutorial1"
                    style={{ width: '200px' }}
                >
                    <span>Subcortical Volume</span>
                </NavLink>
                <NavLink
                    exact
                    to="/tutorial2"
                    className="tutorial2"
                    style={{ width: '200px' }}
                >
                    <span>Cortical Thickness</span>
                </NavLink>
                <NavLink
                    exact
                    to="/tutorial3"
                    className="tutorial3"
                    style={{ width: '200px' }}
                >
                    <span>Surface area</span>
                </NavLink>
                <NavLink
                    exact
                    to="/tutorial4"
                    className="tutorial4"
                    style={{ width: '200px' }}
                >
                    <span>brainAGE</span>
                </NavLink>
            </nav>
            <main className="tool-workspace">
                <article className="tool-panel tool-document">
                    <h1 className="tool-heading">
                        Model Generation and Application for Surface area
                    </h1>
                    <Tutorial3Html />
                </article>
            </main>
        </div>
    );
}
