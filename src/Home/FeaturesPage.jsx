import React from 'react';
import Features from './Features';

class FeaturesPage extends React.PureComponent {
    render() {
        return (
            <div className="home-page page1">
                <div className="home-page-wrapper" id="page1-wrapper">
                    <Features />
                </div>
            </div>
        );
    }
}

export default FeaturesPage;