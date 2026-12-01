import { useEffect } from 'react';

export default function useSlidePointer(deck) {
    useEffect(() => {
        const surface = deck.current;
        const canTrack = window.matchMedia(
            '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
        );
        let link = null;
        let bounds = null;
        let frame = null;
        let position;

        function clearArtwork() {
            if (!link) return;
            link.style.removeProperty('--slide-pan-x');
            link.style.removeProperty('--slide-pan-y');
            link = null;
            bounds = null;
        }

        function reset() {
            if (frame === null && !link) return;
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            clearArtwork();
        }

        function update() {
            frame = null;
            const { x, y } = position;
            if (!bounds) bounds = link.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;
            const offsetX = (x - bounds.left) / bounds.width - 0.5;
            const offsetY = (y - bounds.top) / bounds.height - 0.5;
            link.style.setProperty('--slide-pan-x', `${offsetX * 22}px`);
            link.style.setProperty('--slide-pan-y', `${offsetY * 18}px`);
        }

        function track(event) {
            if (!canTrack.matches || event.pointerType !== 'mouse') return;
            const next = event.target.closest('.home-slide-link');
            if (!next) {
                reset();
                return;
            }
            if (next !== link) {
                clearArtwork();
                link = next;
            }
            position = { x: event.clientX, y: event.clientY };
            if (frame === null) frame = window.requestAnimationFrame(update);
        }

        surface.addEventListener('pointermove', track);
        surface.addEventListener('pointerleave', reset);
        surface.addEventListener('pointercancel', reset);
        window.addEventListener('scroll', reset, { passive: true });
        window.addEventListener('resize', reset);
        window.addEventListener('blur', reset);
        canTrack.addListener(reset);
        return () => {
            surface.removeEventListener('pointermove', track);
            surface.removeEventListener('pointerleave', reset);
            surface.removeEventListener('pointercancel', reset);
            window.removeEventListener('scroll', reset);
            window.removeEventListener('resize', reset);
            window.removeEventListener('blur', reset);
            canTrack.removeListener(reset);
            reset();
        };
    }, [deck]);
}
