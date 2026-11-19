import './explore.css';
import './vault-images.css';

import React, { useState } from 'react';
import FullscreenIcon from '@material-ui/icons/Fullscreen';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import VaultImageViewer from './VaultImageViewer';

const vaultImages = [
    {
        source: 'https://centilebrainwebsiteimage.s3.amazonaws.com/age_distribution_new.jpg',
        alt: 'Age and sex distribution chart',
        caption: 'Age and Sex Distribution of the Datasets in the CentileBrain Data Vault',
        width: 1500,
        height: 1068,
    },
    {
        source: 'https://centilebrainwebsiteimage.s3.amazonaws.com/CentileBrain_Map_2025%3A09%3A22.jpg',
        alt: 'Map of locations contributing datasets',
        caption: 'Geographical Distribution of the Datasets Contributing to the CentileBrain Data Vault',
        width: 1644,
        height: 1167,
    },
];

export default function ExplorePage() {
    const [view, setView] = useState(null);
    const showImage = image => setView({ image, open: true, zoomed: false });
    const closeImage = () => setView(current => ({ ...current, open: false }));
    const toggleZoom = () => setView(current => ({ ...current, zoomed: !current.zoomed }));

    return (
        <div className="tool-page">
            <Header />
            <nav className="tool-navigation">
                <NavLink exact to="/explore">
                    <span>CentileBrain Data Vault</span>
                </NavLink>
                <NavLink exact to="/explore2">
                    <span>Visualize Regional Age-Related Curves</span>
                </NavLink>
            </nav>
            <main className="tool-workspace">
                <div className="tool-figure-grid">
                    {vaultImages.map((image, index) => (
                        <figure
                            key={image.source}
                            className={'tool-panel tool-data-figure site-hover-card ' +
                                (index === 0 ? 'tool-reveal' : 'tool-reveal-next')}
                        >
                            <button
                                type="button"
                                className="vault-image-trigger"
                                aria-label={'View ' + image.alt + ' in detail'}
                                aria-haspopup="dialog"
                                onClick={() => showImage(image)}
                            >
                                <img
                                    src={image.source}
                                    alt={image.alt}
                                    width={image.width}
                                    height={image.height}
                                />
                                <span className="vault-image-expand" aria-hidden="true">
                                    <FullscreenIcon fontSize="small" />
                                </span>
                            </button>
                            <figcaption>{image.caption}</figcaption>
                        </figure>
                    ))}
                </div>
                <a
                    className="tool-data-link tool-reveal-next"
                    href="https://docs.google.com/spreadsheets/d/1d-1bfKskhPSkfFnZXA68h9S7Lla6NRVU/edit?usp=sharing&ouid=108618372729677349330&rtpof=true&sd=true"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    View dataset details <span aria-hidden="true">↗</span>
                </a>
            </main>
            <VaultImageViewer view={view} onClose={closeImage} onZoom={toggleZoom} />
        </div>
    );
}
