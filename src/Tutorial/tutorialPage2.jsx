import './tutorial.css';

import React from 'react';

import Header from '../Home/Header';
import Tutorial2Html from './Tutorial_2_html';
import TutorialNavigation from './TutorialNavigation';

export default function TutorialPage2() {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
            <TutorialNavigation />
            <main className="tool-workspace">
                <article className="tool-panel tool-document site-tutorial-document site-enter">
                    <h1 className="tool-heading">
                        Model Generation and Application for Cortical Thickness
                    </h1>
                    <Tutorial2Html />
                </article>
            </main>
        </div>
    );
}
