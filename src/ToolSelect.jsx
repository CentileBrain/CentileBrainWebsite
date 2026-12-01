import Fade from '@material-ui/core/Fade';
import TextField from '@material-ui/core/TextField';
import useMediaQuery from '@material-ui/core/useMediaQuery';
import React, { useRef } from 'react';

function SelectChevron({ className }) {
    return (
        <span className={className + ' tool-select-chevron'} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path
                    d="m8 10 4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
    );
}

export default function ToolSelect({ children, ...props }) {
    const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', {
        noSsr: true,
    });
    const field = useRef(null);
    const pointerDismissed = useRef(false);

    function finishClose() {
        const clearFocus = pointerDismissed.current;
        pointerDismissed.current = false;
        const trigger =
            field.current &&
            field.current.querySelector('[aria-haspopup="listbox"]');
        // The menu restores focus before its exit finishes. Clear mouse focus
        // then, without stealing focus from another field or a reopened menu.
        if (clearFocus && trigger && document.activeElement === trigger)
            trigger.blur();
    }

    return (
        <TextField
            {...props}
            ref={field}
            className="tool-select"
            fullWidth
            select
            size="small"
            variant="outlined"
            SelectProps={{
                IconComponent: SelectChevron,
                onOpen: () => {
                    pointerDismissed.current = false;
                },
                onClose: event => {
                    // Assistive activation generates a click with no pointer click count.
                    const keyboard =
                        /^key/.test(event.type) ||
                        (event.type === 'click' && event.detail === 0);
                    pointerDismissed.current = !keyboard;
                },
                MenuProps: {
                    getContentAnchorEl: null,
                    anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
                    transformOrigin: { vertical: 'top', horizontal: 'left' },
                    PaperProps: { className: 'tool-select-menu' },
                    TransitionComponent: Fade,
                    transitionDuration: { enter: reduceMotion ? 0 : 220, exit: 0 },
                    TransitionProps: { onExited: finishClose },
                },
            }}
        >
            {children}
        </TextField>
    );
}
