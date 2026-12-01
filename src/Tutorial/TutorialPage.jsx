import './tutorial.css';

import React from 'react';

import Header from '../Home/Header';
import Tutorial1Html from './Tutorial_1_html';
import TutorialNavigation from './TutorialNavigation';

export default function TutorialPage() {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
            <TutorialNavigation />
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
