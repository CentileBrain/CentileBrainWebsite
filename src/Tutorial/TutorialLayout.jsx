import React from 'react';

import Header from '../Home/Header';
import TutorialNavigation from './TutorialNavigation';

export default function TutorialLayout({ children }) {
    return (
        <div className="tool-page site-tutorial-page">
            <Header />
            <TutorialNavigation />
            {children}
        </div>
    );
}
