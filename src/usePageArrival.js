import { useLayoutEffect, useRef } from 'react';

function normalizePath(pathname) {
    return pathname.toLowerCase().replace(/\/+$/, '') || '/';
}

function directionBetween(previous, pathname, groups) {
    const from = normalizePath(previous);
    const to = normalizePath(pathname);
    if (from === to) return undefined;

    const group = groups.find(paths => paths.includes(from) && paths.includes(to));
    if (!group) return 'page';
    return group.indexOf(to) > group.indexOf(from) ? 'forward' : 'back';
}

export default function usePageArrival(pathname, groups) {
    const lastPage = useRef({ pathname });
    const previous = lastPage.current;
    const direction =
        previous.pathname === pathname
            ? previous.direction
            : directionBetween(previous.pathname, pathname, groups);

    useLayoutEffect(() => {
        lastPage.current = { pathname, direction };
    }, [pathname, direction]);

    return direction;
}
