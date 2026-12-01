import React from 'react';

const visitorMapUrl = width =>
    'https://mapmyvisitors.com/map.png?cl=ffffff&w=' +
    width +
    '&t=n&d=-GUhPO3DPtoufQvyW5I-7nFm3o4l1md0ZmxqtMLNspo&co=09263a&ct=ffffff';

export default function Map() {
    return (
        <figure
            className="home-footer-map"
            data-scroll-reveal=""
            style={{ '--motion-order': 1 }}
        >
            <figcaption>Interactive map of website visits</figcaption>
            <a
                className="home-footer-map-link"
                href="https://mapmyvisitors.com/web/1bxe2"
                title="Visit tracker"
                aria-label="Visit tracker"
            >
                <img
                    sizes="(max-width: 520px) calc(100vw - 32px), 450px"
                    srcSet={[450, 900, 1350]
                        .map(width => visitorMapUrl(width) + ' ' + width + 'w')
                        .join(', ')}
                    src={visitorMapUrl(450)}
                    alt=""
                    width="450"
                    height="221"
                    loading="lazy"
                    decoding="async"
                />
            </a>
        </figure>
    );
}
