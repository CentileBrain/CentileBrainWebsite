import './tutorial.css';

import React from 'react';

import Header from '../Home/Header';
import Tutorial4Html from './Tutorial_4_html';
import TutorialNavigation from './TutorialNavigation';

export default function TutorialPage4() {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
            <TutorialNavigation />
            <main className="tool-workspace">
                <article className="tool-panel tool-document site-tutorial-document site-enter">
                    <h1 className="tool-heading">
                        BrainAGE Prediction Model Generation and Application
                    </h1>
                    <Tutorial4Html />
                </article>
            </main>
        </div>
    );
}
