import React from 'react';

import Header from '../Home/Header';
import ModelNavigation from './ModelNavigation';
import Model_2_html from './model_2_html';

export default function ModelPage2() {
    return (
        <div className="tool-page">
            <Header />
            <ModelNavigation />
            <main className="tool-workspace">
                <article className="tool-panel tool-document tool-reveal">
                    <h1 className="tool-heading">CentileBrain Model</h1>
                    <Model_2_html />
                </article>
            </main>
        </div>
    );
}
