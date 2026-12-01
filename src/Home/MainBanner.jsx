import './hero.css';

import React, { useEffect, useRef, useState } from 'react';

export default function MainBanner() {
    const visual = useRef(null);
    const sweepAnchor = useRef(null);
    const [sweep, setSweep] = useState('ready');

    useEffect(() => {
        if (!window.IntersectionObserver) {
            setSweep('visible');
            return undefined;
        }

        const observer = new window.IntersectionObserver(
            entries => {
                if (entries[entries.length - 1].isIntersecting) {
                    setSweep('visible');
                } else {
                    setSweep(current =>
                        current === 'visible' ? 'leaving' : current
                    );
                }
            },
            { rootMargin: '-88px 0px -8px' }
        );
        observer.observe(sweepAnchor.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const surface = visual.current;
        const canTrack = window.matchMedia(
            '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)'
        );
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let frame = null;
        let pointer;

        function update() {
            frame = null;
            const bounds = surface.getBoundingClientRect();
            const x = (pointer.x - bounds.left) / bounds.width - 0.5;
            const y = (pointer.y - bounds.top) / bounds.height - 0.5;
            surface.style.setProperty('--hero-pan-x', `${x * 18}px`);
            surface.style.setProperty('--hero-pan-y', `${y * 14}px`);
            surface.style.setProperty('--hero-tilt-x', `${y * -6}deg`);
            surface.style.setProperty('--hero-tilt-y', `${x * 8}deg`);
        }

        function track(event) {
            if (
                !canTrack.matches ||
                (event.pointerType !== 'mouse' && event.pointerType !== 'pen')
            )
                return;
            if (!surface.hasAttribute('data-hovered'))
                surface.setAttribute('data-hovered', '');
            pointer = { x: event.clientX, y: event.clientY };
            if (frame === null) frame = window.requestAnimationFrame(update);
        }

        function reset() {
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            surface.removeAttribute('data-hovered');
            surface.style.removeProperty('--hero-pan-x');
            surface.style.removeProperty('--hero-pan-y');
            surface.style.removeProperty('--hero-tilt-x');
            surface.style.removeProperty('--hero-tilt-y');
        }

        function motionPreferenceChanged(event) {
            if (!event.matches) return;
            reset();
        }

        surface.addEventListener('pointerenter', track);
        surface.addEventListener('pointermove', track);
        surface.addEventListener('pointerleave', reset);
        surface.addEventListener('pointercancel', reset);
        window.addEventListener('blur', reset);
        reducedMotion.addListener(motionPreferenceChanged);
        return () => {
            surface.removeEventListener('pointerenter', track);
            surface.removeEventListener('pointermove', track);
            surface.removeEventListener('pointerleave', reset);
            surface.removeEventListener('pointercancel', reset);
            window.removeEventListener('blur', reset);
            reducedMotion.removeListener(motionPreferenceChanged);
            reset();
        };
    }, []);

    function finishSweep(event) {
        if (
            event.target === event.currentTarget &&
            event.propertyName.includes('mask-position')
        ) {
            setSweep(current => (current === 'leaving' ? 'ready' : current));
        }
    }

    return (
        <section className="home-hero" aria-labelledby="home-hero-title">
            <div className="home-hero-inner">
                <div className="home-hero-copy">
                    <h1 id="home-hero-title">CentileBrain</h1>
                    <p>
                        CentileBrain offers the opportunity to generate metrics for
                        typical brain trajectories for research purposes only based
                        on models provided by the{' '}
                        <strong>ENIGMA Lifespan Working Group</strong>
                    </p>
                </div>
                <div
                    className="home-hero-visual"
                    ref={visual}
                    data-sweep={sweep}
                    aria-hidden="true"
                >
                    <span className="home-hero-sweep-anchor" ref={sweepAnchor} />
                    <div className="home-hero-illumination" />
                    <div className="home-hero-stage">
                        <div
                            className="home-hero-photo"
                            onTransitionEnd={finishSweep}
                        >
                            <div className="home-hero-artwork" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
