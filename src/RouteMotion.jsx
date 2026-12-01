import React, { useEffect, useRef } from 'react';

export default function RouteMotion({ children, pageArrival }) {
    const route = useRef(null);

    useEffect(() => {
        if (
            !window.IntersectionObserver ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const surface = route.current;
        const selector = '[data-scroll-reveal]:not([data-revealed])';
        const observed = new Set();
        const observer = new window.IntersectionObserver(
            entries => {
                for (const { isIntersecting, target } of entries) {
                    if (
                        isIntersecting &&
                        surface.contains(target) &&
                        observed.delete(target)
                    ) {
                        target.setAttribute('data-revealed', '');
                        observer.unobserve(target);
                    }
                }
            },
            { rootMargin: '0px 0px -24px', threshold: 0.06 }
        );

        function observe(element) {
            if (!observed.has(element)) {
                observed.add(element);
                observer.observe(element);
            }
        }

        for (const element of surface.querySelectorAll(selector)) observe(element);
        const mutations =
            window.MutationObserver &&
            new window.MutationObserver(records => {
                for (const element of observed) {
                    if (!surface.contains(element)) {
                        observer.unobserve(element);
                        observed.delete(element);
                    }
                }
                for (const record of records) {
                    for (const node of record.addedNodes) {
                        if (node.nodeType !== 1 || !surface.contains(node)) continue;
                        if (node.matches(selector)) observe(node);
                        for (const element of node.querySelectorAll(selector))
                            observe(element);
                    }
                }
            });
        if (mutations)
            mutations.observe(surface, { childList: true, subtree: true });

        return () => {
            if (mutations) mutations.disconnect();
            observer.disconnect();
            observed.clear();
        };
    }, []);

    return (
        <div className="site-route" data-page-arrival={pageArrival} ref={route}>
            {children}
        </div>
    );
}
