/*eslint-disable */
import React from 'react';
import { HashRouter as Router, Route, Switch, useLocation } from 'react-router-dom';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import ContactPage from './Contact/ContactPage';
import Privacy from './Contact/PrivacyPage';
import ExplorePage from './Explore/ExplorePage';
import PublicationsPage from './Publications/PublicationsPage';
import TeamPage from './Team/TeamPage';
import ExplorePage2 from './Explore/ExplorePage2';
import ModelPage from './Model/ModelPage';
import Home from './Home';
import BrainAgeModelPage from './BrainAge/BrainAgeModel';
import BrainAgeModel2Page from './BrainAge/BrainAgeModel2';
import BrainAgeModel3Page from './BrainAge/BrainAgeModel3';
import FaqPage from './Faq/FaqPage';
import ScrollToTop from './ScrollToTop';
import './tool-pages.css';
import './site-interactions.css';

function lazyReferencePage(load) {
    return React.lazy(() => new Promise(resolve => {
        load(page => resolve({ default: page.default || page }));
    }));
}

const TutorialPage = lazyReferencePage(resolve => {
    require.ensure([], require => resolve(require('./Tutorial/TutorialPage')), 'tutorial-volume');
});
const TutorialPage2 = lazyReferencePage(resolve => {
    require.ensure([], require => resolve(require('./Tutorial/tutorialPage2')), 'tutorial-thickness');
});
const TutorialPage3 = lazyReferencePage(resolve => {
    require.ensure([], require => resolve(require('./Tutorial/TutorialPage3')), 'tutorial-area');
});
const TutorialPage4 = lazyReferencePage(resolve => {
    require.ensure([], require => resolve(require('./Tutorial/TutorialPage4')), 'tutorial-brainage');
});
const ModelPage2 = lazyReferencePage(resolve => {
    require.ensure([], require => resolve(require('./Model/ModelPage2')), 'model-guide');
});

function ReferencePage({ page: Page }) {
    return (
        <React.Suspense fallback={<p className="tool-workspace" role="status">Opening page…</p>}>
            <Page />
        </React.Suspense>
    );
}

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <TransitionGroup>
            <CSSTransition key={location.pathname} classNames="fade" timeout={300}>
                <Switch location={location}>
                    <Route exact path="/">
                        <Home />
                    </Route>
                    <Route path="/csv">
                        <h2>hey</h2>
                    </Route>
                    <Route path="/explore">
                        <ExplorePage />
                    </Route>
                    <Route path="/explore2">
                        <ExplorePage2 />
                    </Route>
                    <Route path="/publications">
                        <PublicationsPage />
                    </Route>
                    <Route path="/tutorial">
                        <ReferencePage page={TutorialPage} />
                    </Route>
                    <Route path="/tutorial2">
                        <ReferencePage page={TutorialPage2} />
                    </Route>
                    <Route path="/tutorial3">
                        <ReferencePage page={TutorialPage3} />
                    </Route>
                    <Route path="/tutorial4">
                        <ReferencePage page={TutorialPage4} />
                    </Route>
                    <Route path="/model">
                        <ModelPage />
                    </Route>
                    <Route path="/model2">
                        <ReferencePage page={ModelPage2} />
                    </Route>
                    <Route path="/team">
                        <TeamPage />
                    </Route>
                    <Route path="/contact">
                        <ContactPage />
                    </Route>
                    <Route path="/privacy">
                        <Privacy />
                    </Route>
                    <Route path="/brainAge_developmental">
                        <BrainAgeModelPage />
                    </Route>

                    <Route path="/brainAge_global">
                        <BrainAgeModel2Page />
                    </Route>
                    <Route path="/brainAge_network">
                        <BrainAgeModel3Page />
                    </Route>

                    <Route path="/faq">
                        <FaqPage />
                    </Route>
                    <Route
                        path="/eHarmonize"
                        component={() => {
                            window.location.href =
                                'https://github.com/ahzhu/eharmonize';
                            return null;
                        }}
                    />
                    <Route
                        path="/engima"
                        component={() => {
                            window.location.href = 'https://enigma.ini.usc.edu/';
                            return null;
                        }}
                    />
                    <Route
                        path="/sophia"
                        component={() => {
                            window.location.href =
                                'https://www.centreforbrainhealth.ca/frangou-sophia';
                            return null;
                        }}
                    />
                    <Route
                        path="/paul"
                        component={() => {
                            window.location.href =
                                'https://keck.usc.edu/faculty-search/paul-m-thompson/';
                            return null;
                        }}
                    />
                    <Route
                        path="/ruiyang"
                        component={() => {
                            window.location.href =
                                'https://www.researchgate.net/profile/Ruiyang-Ge';
                            return null;
                        }}
                    />
                    <Route
                        path="/yuetong"
                        component={() => {
                            window.location.href =
                                'https://linkedin.com/in/yuetong-jordan-yu';
                            return null;
                        }}
                    />
                    <Route
                        path="/vera"
                        component={() => {
                            window.location.href =
                                'https://www.linkedIn.com/in/VeraFanYunan';
                            return null;
                        }}
                    />
                    <Route
                        path="/chuntong"
                        component={() => {
                            window.location.href = 'https://cgao.info';
                            return null;
                        }}
                    />
                    <Route
                        path="/yixuan"
                        component={() => {
                            window.location.href =
                                'https://www.linkedin.com/in/yi-xuan-qi';
                            return null;
                        }}
                    />
                    <Route
                        path="/faye"
                        component={() => {
                            window.location.href =
                                'https://www.linkedin.com/in/faye-new';
                            return null;
                        }}
                    />
                    <Route
                        path="/shalaila"
                        component={() => {
                            window.location.href =
                                'https://www.ncbi.nlm.nih.gov/myncbi/shalaila.haas.1/bibliography/public/';
                            return null;
                        }}
                    />
                    <Route
                        path="/amirhossein"
                        component={() => {
                            window.location.href =
                                'https://scholar.google.com/citations?user=crohCoMAAAAJ&hl=en&oi=ao';
                            return null;
                        }}
                    />
                    <Route
                        path="/shiyu"
                        component={() => {
                            window.location.href =
                                'https://www.linkedin.com/in/shiyu-chen-code/';
                            return null;
                        }}
                    />
                    <Route
                        path="/kdu"
                        component={() => {
                            window.location.href =
                                'https://www.linkedin.com/in/kdu4/';
                            return null;
                        }}
                    />
                    <Route
                        path="/ali"
                        component={() => {
                            window.location.href =
                                'https://www.linkedin.com/in/andrewyzli/';
                            return null;
                        }}
                    />
                </Switch>
            </CSSTransition>
        </TransitionGroup>
    );
}

function App() {
    return (
        <Router>
            <ScrollToTop />
            <AnimatedRoutes />
        </Router>
    );
}

export default App;
