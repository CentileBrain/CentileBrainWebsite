import React from 'react';

import Header from '../Home/Header';
import Model2Html from './model_2_html';
import ModelNavigation from './ModelNavigation';

export default function ModelPage2() {
    return (
        <div className="tool-page">
            <Header />
            <ModelNavigation />
            <main className="tool-workspace">
                <article className="tool-panel tool-document">
                    <h1 className="tool-heading">CentileBrain Model</h1>
                    <Model2Html />
                </article>
            </main>
        </div>
    );
}
