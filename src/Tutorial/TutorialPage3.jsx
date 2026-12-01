import './tutorial.css';

import React from 'react';

import Header from '../Home/Header';
import Tutorial3Html from './Tutorial_3_html';
import TutorialNavigation from './TutorialNavigation';

export default function TutorialPage3() {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
            <TutorialNavigation />
            <main className="tool-workspace">
                <article className="tool-panel tool-document site-tutorial-document site-enter">
                    <h1 className="tool-heading">
                        Model Generation and Application for Surface area
                    </h1>
                    <Tutorial3Html />
                </article>
            </main>
        </div>
    );
}
