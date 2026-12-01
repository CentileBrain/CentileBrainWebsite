import Dialog from '@material-ui/core/Dialog';
import Grow from '@material-ui/core/Grow';
import IconButton from '@material-ui/core/IconButton';
import useMediaQuery from '@material-ui/core/useMediaQuery';
import CloseIcon from '@material-ui/icons/Close';
import ZoomInIcon from '@material-ui/icons/ZoomIn';
import ZoomOutIcon from '@material-ui/icons/ZoomOut';
import React, { useRef } from 'react';

export default function VaultImageViewer({ view, onClose, onZoom }) {
    const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', {
        noSsr: true,
    });

    const zoomButton = useRef(null);
    const closeButton = useRef(null);
    const imageStage = useRef(null);

    if (!view) {
        return null;
    }

    const { image, open, zoomed } = view;
    const stageClass = zoomed
        ? 'vault-viewer-stage vault-viewer-zoomed'
        : 'vault-viewer-stage';

    const wrapTab = event => {
        if (event.key !== 'Tab') {
            return;
        }

        const first = zoomButton.current;
        const last = zoomed ? imageStage.current : closeButton.current;
        if (event.shiftKey && event.target === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={false}
            TransitionComponent={Grow}
            transitionDuration={reduceMotion ? 0 : { enter: 290, exit: 160 }}
            BackdropProps={{ className: 'vault-viewer-backdrop' }}
            PaperProps={{
                className: 'vault-viewer',
                'aria-label': image.alt,
                onKeyDown: wrapTab,
            }}
        >
            <div className="vault-viewer-controls">
                <IconButton
                    ref={zoomButton}
                    className={zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}
                    aria-label={
                        zoomed ? 'Fit image to window' : 'View image at actual size'
                    }
                    aria-pressed={zoomed}
                    onClick={onZoom}
                >
                    {zoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
                </IconButton>
                <IconButton
                    ref={closeButton}
                    aria-label="Close image"
                    onClick={onClose}
                    autoFocus
                >
                    <CloseIcon />
                </IconButton>
            </div>
            <div
                key={image.source}
                ref={imageStage}
                className={stageClass}
                tabIndex={zoomed ? 0 : -1}
                role="region"
                aria-label={image.alt}
            >
                <img
                    className="vault-viewer-image"
                    src={image.source}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                />
            </div>
        </Dialog>
    );
}
