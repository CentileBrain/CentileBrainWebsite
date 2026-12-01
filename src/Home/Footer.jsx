import React from 'react';
import { Link } from 'react-router-dom';

import Map from './Map';

const footerLinkGroups = [
    [
        { to: '/explore', label: 'Explore the CentileBrain Dataset' },
        { to: '/model', label: 'Use CentileBrain to Generate Estimates' },
        { to: '/model2', label: 'The CentileBrain Model' },
        { to: '/brainAge_developmental', label: 'Global BrainAGE' },
        { to: '/brainAge_network', label: 'Network BrainAGE' },
    ],
    [
        { to: '/eHarmonize', label: 'eHarmonize' },
        { to: '/faq', label: 'Frequently Asked Questions' },
        { to: '/team', label: 'CentileBrain Core Team' },
        { to: '/publications', label: 'CentileBrain Publications' },
    ],
];

export default function Footer() {
    return (
        <footer id="footer" className="home-footer dark">
            <div className="home-footer-inner">
                <nav
                    className="home-footer-nav"
                    aria-label="Footer navigation"
                    data-scroll-reveal=""
                >
                    {footerLinkGroups.map(links => (
                        <ul className="home-footer-links" key={links[0].to}>
                            {links.map(({ to, label }) => (
                                <li key={to}>
                                    <Link to={to}>{label}</Link>
                                </li>
                            ))}
                        </ul>
                    ))}
                </nav>
                <Map />
            </div>
        </footer>
    );
}
