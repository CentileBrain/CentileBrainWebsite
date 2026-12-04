import './tutorial.css';

import React from 'react';

import Tutorial1Html from './Tutorial_1_html';
import TutorialDocument from './TutorialDocument';

export default function TutorialPage() {
    return (
        <TutorialDocument title="Model Generation and Application for Subcortical Volume">
            <Tutorial1Html />
        </TutorialDocument>
    );
}
