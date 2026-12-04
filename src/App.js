/*eslint-disable */
import React from 'react';
import DocumentTitle from 'react-document-title';
import {
    HashRouter as Router,
    Redirect,
    Route,
    Switch,
    matchPath,
    useLocation,
} from 'react-router-dom';
import ContactPage from './Contact/ContactPage';
import Privacy from './Contact/PrivacyPage';
import ExplorePage from './Explore/ExplorePage';
import PublicationsPage from './Publications/PublicationsPage';
import TeamPage from './Team/TeamPage';
import ExplorePage2 from './Explore/ExplorePage2';
import Home from './Home';
import { brainAgePages, calculatorCatalog } from './calculatorCatalog';
import CalculatorWorkspace, { calculatorRouteIndex } from './CalculatorWorkspace';
import FaqPage from './Faq/FaqPage';
import ScrollToTop from './ScrollToTop';
import RouteMotion from './RouteMotion';
import usePageArrival from './usePageArrival';
import ToolSection from './ToolSection';
import Header from './Home/Header';
import ReferencePage, { referencePage } from './ReferencePage';
import TutorialLayout from './Tutorial/TutorialLayout';
import './tool-pages.css';
import './site-interactions.css';
import './site-motion.css';
import './site-loading.css';
import './control-motion.css';

const TutorialPage = referencePage('tutorial-volume', resolve => {
    require.ensure(
        [],
        require => resolve(require('./Tutorial/TutorialPage')),
        'tutorial-volume'
    );
});
const TutorialPage2 = referencePage('tutorial-thickness', resolve => {
    require.ensure(
        [],
        require => resolve(require('./Tutorial/tutorialPage2')),
        'tutorial-thickness'
    );
});
const TutorialPage3 = referencePage('tutorial-area', resolve => {
    require.ensure(
        [],
        require => resolve(require('./Tutorial/TutorialPage3')),
        'tutorial-area'
    );
});
const TutorialPage4 = referencePage('tutorial-brainage', resolve => {
    require.ensure(
        [],
        require => resolve(require('./Tutorial/TutorialPage4')),
        'tutorial-brainage'
    );
});
const ModelPage2 = referencePage('model-guide', resolve => {
    require.ensure(
        [],
        require => resolve(require('./Model/ModelPage2')),
        'model-guide'
    );
});

const toolSections = [
    {
        label: 'Explore CentileBrain',
        pages: [
            {
                path: '/explore',
                label: 'CentileBrain Data Vault',
                component: ExplorePage,
            },
            {
                path: '/explore2',
                label: 'Visualize Regional Age-Related Curves',
                component: ExplorePage2,
            },
        ],
    },
];

const pageArrivalGroups = [
    ...toolSections.map(({ pages }) => pages.map(({ path }) => path.toLowerCase())),
    brainAgePages.map(({ path }) => path.toLowerCase()),
    ['/tutorial', '/tutorial2', '/tutorial3', '/tutorial4'],
];

function SiteRoutes() {
    const location = useLocation();
    const pageArrival = usePageArrival(location.pathname, pageArrivalGroups);
    const calculatorIndex = calculatorRouteIndex(location.pathname);
    return (
        <React.Fragment>
            <CalculatorWorkspace
                key="calculators"
                activeIndex={calculatorIndex}
                pageArrival={pageArrival}
                preloadCatalog={calculatorCatalog}
            />
            {calculatorIndex === null && (
                <OtherRoutes location={location} pageArrival={pageArrival} />
            )}
        </React.Fragment>
    );
}

function OtherRoutes({ location, pageArrival }) {
    for (const { label, pages, workspace } of toolSections) {
        const activeIndex = pages.findIndex(({ path }) =>
            matchPath(location.pathname, { path })
        );
        if (activeIndex !== -1) {
            return (
                <ToolSection
                    key={label}
                    label={label}
                    pages={pages}
                    activeIndex={activeIndex}
                    routePath={location.pathname}
                    pageArrival={pageArrival}
                    workspace={workspace}
                />
            );
        }
    }

    const tutorial = ['/tutorial', '/tutorial2', '/tutorial3', '/tutorial4'].some(
        path => matchPath(location.pathname, { path })
    );
    const Surface = tutorial ? TutorialLayout : React.Fragment;
    return (
        <RouteMotion
            key={tutorial ? 'tutorial-section' : location.pathname}
            pageArrival={pageArrival}
        >
            <Surface>
                <Switch location={location}>
                    <Route exact path="/">
                        <Home />
                    </Route>
                    <Route path="/csv">
                        <h2>hey</h2>
                    </Route>
                    <Route path="/publications">
                        <PublicationsPage />
                    </Route>
                    <Route path="/tutorial">
                        <ReferencePage
                            key="tutorial-volume"
                            page={TutorialPage}
                            embedded
                        />
                    </Route>
                    <Route path="/tutorial2">
                        <ReferencePage
                            key="tutorial-thickness"
                            page={TutorialPage2}
                            embedded
                        />
                    </Route>
                    <Route path="/tutorial3">
                        <ReferencePage
                            key="tutorial-area"
                            page={TutorialPage3}
                            embedded
                        />
                    </Route>
                    <Route path="/tutorial4">
                        <ReferencePage
                            key="tutorial-brainage"
                            page={TutorialPage4}
                            embedded
                        />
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
                    <Route path="/faq">
                        <FaqPage />
                    </Route>
                    <Route
                        path="/eHarmonize"
                        component={() => {
                            window.location.replace(
                                'https://github.com/ahzhu/eharmonize'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/engima"
                        component={() => {
                            window.location.replace('https://enigma.ini.usc.edu/');
                            return null;
                        }}
                    />
                    <Route
                        path="/sophia"
                        component={() => {
                            window.location.replace(
                                'https://www.centreforbrainhealth.ca/frangou-sophia'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/paul"
                        component={() => {
                            window.location.replace(
                                'https://keck.usc.edu/faculty-search/paul-m-thompson/'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/ruiyang"
                        component={() => {
                            window.location.replace('https://ruiyangge.github.io/');
                            return null;
                        }}
                    />
                    <Route
                        path="/yuetong"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/yuetong-jordan-yu/'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/vera"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/verafanyn/'
                            );
                            return null;
                        }}
                    />
                    <Redirect exact from="/chuntong" to="/team" />
                    <Route
                        path="/yixuan"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/yi-xuan-qi'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/faye"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/faye-new'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/shalaila"
                        component={() => {
                            window.location.replace(
                                'https://www.ncbi.nlm.nih.gov/myncbi/shalaila.haas.1/bibliography/public/'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/amirhossein"
                        component={() => {
                            window.location.replace(
                                'https://scholar.google.com/citations?user=crohCoMAAAAJ&hl=en&oi=ao'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/shiyu"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/shiyu-chen-code/'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/kdu"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/kdu4/'
                            );
                            return null;
                        }}
                    />
                    <Route
                        path="/ali"
                        component={() => {
                            window.location.replace(
                                'https://www.linkedin.com/in/andrewyzli/'
                            );
                            return null;
                        }}
                    />
                    <Redirect to="/" />
                </Switch>
            </Surface>
        </RouteMotion>
    );
}

function App() {
    return (
        <DocumentTitle title="CentileBrain">
            <Router>
                <ScrollToTop />
                <SiteRoutes />
            </Router>
        </DocumentTitle>
    );
}

export default App;
