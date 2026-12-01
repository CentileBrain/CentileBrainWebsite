import './feature.css';

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import coreTeamImage from './data/slides/core-team.webp';
import eharmonizeImage from './data/slides/eharmonize.webp';
import exploreDatasetImage from './data/slides/explore-dataset.webp';
import faqImage from './data/slides/faq.webp';
import generateEstimatesImage from './data/slides/generate-estimates.webp';
import generateModelsImage from './data/slides/generate-models.webp';
import globalBrainAgeImage from './data/slides/global-brainage.webp';
import networkBrainAgeImage from './data/slides/network-brainage.webp';
import publicationsImage from './data/slides/publications.webp';
import useSlidePointer from './useSlidePointer';

const features = [
    {
        title: 'Explore Dataset',
        image: exploreDatasetImage,
        link: '/explore',
        accent: '#9fb7e5',
    },
    {
        title: 'Generate Estimates',
        image: generateEstimatesImage,
        link: '/model',
        accent: '#8fa8ec',
    },
    {
        title: 'Generate Models',
        image: generateModelsImage,
        link: '/tutorial',
        accent: '#74bbeb',
    },
    {
        title: 'Global BrainAGE',
        image: globalBrainAgeImage,
        link: '/brainAge_global',
        accent: '#a1adf0',
    },
    {
        title: 'Network BrainAGE',
        image: networkBrainAgeImage,
        link: '/brainAge_network',
        accent: '#b1a4e4',
    },
    {
        title: 'eHarmonize',
        image: eharmonizeImage,
        link: '/eHarmonize',
        accent: '#88c7d9',
    },
    { title: 'FAQ', image: faqImage, link: '/faq', accent: '#799ce6' },
    { title: 'Core Team', image: coreTeamImage, link: '/team', accent: '#a4c2d0' },
    {
        title: 'Publications',
        image: publicationsImage,
        link: '/publications',
        accent: '#84bbf0',
    },
].map(feature => ({ ...feature, id: 'home-slide-' + feature.link.slice(1) }));

export default function Features() {
    const deck = useRef(null);
    const railRange = useRef(null);
    const [railVisible, setRailVisible] = useState(false);
    const [activeSlide, setActiveSlide] = useState(null);

    useSlidePointer(deck);

    useEffect(() => {
        const slides = Array.from(deck.current.querySelectorAll('.home-slide'));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        function limitFastScroll(event) {
            if (
                reduceMotion.matches ||
                event.ctrlKey ||
                event.metaKey ||
                event.defaultPrevented
            )
                return;
            if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

            const viewport = document.documentElement.clientHeight;
            const unit =
                event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport : 1;
            const delta = event.deltaY * unit;
            if (Math.abs(delta) <= viewport) return;

            const region = event.target.closest(
                '.home-hero, .home-slide, .home-footer'
            );
            if (!region) return;

            const bounds = region.getBoundingClientRect();
            let index = slides.indexOf(region);
            if (index >= 0) {
                if (Math.abs(bounds.top) > 2 || bounds.height > viewport + 1) return;
            } else if (
                region.classList.contains('home-hero') &&
                window.scrollY <= 2
            ) {
                index = -1;
            } else if (
                region.classList.contains('home-footer') &&
                Math.abs(bounds.bottom - viewport) <= 2 &&
                bounds.height <= viewport
            ) {
                index = slides.length;
            } else {
                return;
            }

            const next = slides[index + Math.sign(delta)];
            if (!next) return;
            event.preventDefault();
            next.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }

        // Preserve native wheel scrolling except for deltas that could skip a full slide.
        window.addEventListener('wheel', limitFastScroll, { passive: false });
        return () => window.removeEventListener('wheel', limitFastScroll);
    }, []);

    useEffect(() => {
        if (!window.IntersectionObserver) return;

        const range = railRange.current;
        const threshold = 0.51;
        const observer = new window.IntersectionObserver(
            entries => {
                const railEntry = entries.find(entry => entry.target === range);
                if (railEntry) setRailVisible(railEntry.isIntersecting);

                const visibleSlide = entries.find(
                    entry =>
                        entry.target !== range &&
                        entry.intersectionRatio >= threshold
                );
                setActiveSlide(current => {
                    if (visibleSlide) return visibleSlide.target.id;
                    return entries.some(entry => entry.target.id === current)
                        ? null
                        : current;
                });
            },
            { threshold: [0, threshold] }
        );

        observer.observe(range);
        for (const slide of deck.current.querySelectorAll('.home-slide')) {
            observer.observe(slide);
        }
        return () => observer.disconnect();
    }, []);

    function jumpTo(id) {
        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        document.getElementById(id).scrollIntoView({
            block: 'start',
            behavior: reduceMotion ? 'instant' : 'smooth',
        });
    }

    return (
        <div className="home-slides" ref={deck} id="page1-wrapper">
            <div
                className="home-slide-rail-range"
                ref={railRange}
                aria-hidden="true"
            />
            <div
                className="home-slide-rail"
                data-visible={railVisible ? '' : undefined}
            >
                <nav className="home-slide-index" aria-label="Homepage slides">
                    {features.map(({ id, title }) => (
                        <button
                            key={id}
                            type="button"
                            className="home-slide-stop"
                            aria-controls={id}
                            aria-current={activeSlide === id ? 'step' : undefined}
                            onClick={() => jumpTo(id)}
                        >
                            {title}
                        </button>
                    ))}
                </nav>
            </div>
            {features.map(({ id, title, image, link, accent }) => (
                <section
                    className="home-slide"
                    id={id}
                    key={id}
                    aria-labelledby={id + '-title'}
                    data-active={activeSlide === id ? '' : undefined}
                    style={{ '--slide-accent': accent }}
                >
                    <Link className="home-slide-link" to={link}>
                        <div className="home-slide-scene">
                            <div className="home-slide-copy" data-scroll-reveal="">
                                <h2 id={id + '-title'}>{title}</h2>
                            </div>
                            <div
                                className="home-slide-media"
                                data-scroll-reveal=""
                                aria-hidden="true"
                            >
                                <img
                                    className="home-slide-image"
                                    src={image}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    draggable={false}
                                    onError={event => {
                                        event.currentTarget.hidden = true;
                                    }}
                                />
                            </div>
                        </div>
                    </Link>
                </section>
            ))}
        </div>
    );
}
