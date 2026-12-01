export const preloadConcurrency = 3;
export const calculatorSelectionDelay = 150;
export const documentQuietPeriod = 1800;
export const preloadDeadline = 16000;

function createFrame(entry, now, attempt = 0, processed = false) {
    return {
        ...entry,
        attempt,
        startedAt: now,
        state: 'loading',
        lastDocumentAt: null,
        processed,
    };
}

function settleAt(frame) {
    if (frame.processed) return Infinity;
    if (frame.state === 'error') return frame.startedAt;
    const deadline = frame.startedAt + preloadDeadline;
    if (frame.state !== 'document-loaded') return deadline;
    // A first load can be a hosted startup page. Give its own navigation
    // a brief chance to finish, while bounding the preparation of every app.
    return Math.min(deadline, frame.lastDocumentAt + documentQuietPeriod);
}

export function nextPreloadWake(frames) {
    return frames.reduce((next, frame) => Math.min(next, settleAt(frame)), Infinity);
}

export function startSelectedCalculator(frames, catalog, url, now) {
    if (frames.some(frame => frame.url === url)) return frames;
    const entry = catalog.find(calculator => calculator.url === url);
    return entry ? [...frames, createFrame(entry, now)] : frames;
}

export function advancePreload(frames, catalog, priority, now, online) {
    let next = frames;
    for (let index = 0; index < frames.length; index++) {
        const frame = frames[index];
        if (!frame.processed && settleAt(frame) <= now) {
            if (next === frames) next = frames.slice();
            next[index] = { ...frame, processed: true };
        }
    }
    if (!online) return next;

    const launched = new Set(next.map(frame => frame.url));
    const pending = next.filter(frame => !frame.processed);
    const origins = new Set(pending.map(frame => frame.origin));
    const queue = catalog.filter(entry => !launched.has(entry.url));
    // A selection can start while the queue is full. Count that request here
    // so background work pauses until there is capacity again.
    let slots = preloadConcurrency - pending.length;
    // Keep insertion order of existing iframes intact. Reparenting a frame
    // can restart its Shiny session.
    while (slots > 0 && queue.length) {
        let index = queue.findIndex(entry => entry.url === priority);
        if (index < 0) index = queue.findIndex(entry => !origins.has(entry.origin));
        if (index < 0) index = 0;
        const [entry] = queue.splice(index, 1);
        if (next === frames) next = frames.slice();
        next.push(createFrame(entry, now));
        origins.add(entry.origin);
        slots--;
    }
    return next;
}

export function recordPreloadEvent(frames, previous, state, now) {
    const current = frames.find(
        frame => frame.url === previous.url && frame.attempt === previous.attempt
    );
    if (!current || (current.processed && current.state === state)) return frames;
    return frames.map(frame =>
        frame === current
            ? {
                  ...frame,
                  state,
                  lastDocumentAt:
                      state === 'document-loaded' ? now : frame.lastDocumentAt,
              }
            : frame
    );
}

export function reloadPreload(frames, previous, now) {
    const current =
        previous &&
        frames.find(
            frame => frame.url === previous.url && frame.attempt === previous.attempt
        );
    if (!current) return frames;
    // A user-requested reload is a new session for this one URL, not a new
    // background-preload job or a reason to invalidate every stored app.
    return frames.map(frame =>
        frame === current
            ? createFrame(frame, now, frame.attempt + 1, frame.processed)
            : frame
    );
}
