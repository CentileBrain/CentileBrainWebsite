import './static/style';

import React from 'react';

import Features from './Features';
import Footer from './Footer';
import Header from './Header';
import MainBanner from './MainBanner';

class Home extends React.PureComponent {
    scrollToUploadData(ref) {
        console.log(ref);
        ref.current.scrollIntoView();
    }

    render() {
        return (
            <div>
                <Header />
                <div className="home-wrapper">
                    <MainBanner />
                    <Features />
                </div>
                <Footer></Footer>
            </div>
        );
    }
}

export default Home;
