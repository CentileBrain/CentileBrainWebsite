import './tutorial.css';

import React from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import Tutorial1Html from './Tutorial_1_html';

export default function TutorialPage() {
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
                        Model Generation and Application for Subcortical Volume
                    </h1>
                    <Tutorial1Html />
                </article>
            </main>
        </div>
    );
}
