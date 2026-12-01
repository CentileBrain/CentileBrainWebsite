let plot = document.getElementById('plot');
const emptyPlot = plot.cloneNode(false);
const feedback = document.getElementById('feedback');
const statusMessage = document.getElementById('status');
const retry = document.getElementById('retry');
const curve = new URLSearchParams(window.location.search).get('curve') || '';
const file = /^(sv|ct|ca)\/(?:female|male)Centile\/([1-9][0-9]?)\.json\.gz$/.exec(
    curve
);
const validCurve = file && Number(file[2]) <= (file[1] === 'sv' ? 14 : 68);
let drawing = false;

async function drawCurve() {
    if (drawing) return;
    drawing = true;
    feedback.hidden = false;
    feedback.setAttribute('data-pending', '');
    retry.hidden = true;
    statusMessage.textContent = 'Loading curve…';
    plot.setAttribute('aria-busy', 'true');

    let timer;
    const target = plot;
    const purge = () => {
        if (window.Plotly && window.Plotly.purge) {
            try {
                window.Plotly.purge(target);
            } catch (error) {
                // A partially initialized renderer may not have a complete graph to purge.
            }
        }
    };
    try {
        const controller = new AbortController();
        const deadline = new Promise((resolve, reject) => {
            timer = window.setTimeout(() => {
                reject(new Error('Curve loading timed out'));
                controller.abort();
            }, 15000);
        });
        const render = async () => {
            const response = await fetch(curve, { signal: controller.signal });
            if (!response.ok) {
                throw new Error('Unable to fetch the curve');
            }
            const bytes = await response.arrayBuffer();
            if (target !== plot) return;
            const chart = JSON.parse(
                window.pako.ungzip(new Uint8Array(bytes), { to: 'string' })
            );
            if (
                !chart ||
                !Array.isArray(chart.data) ||
                !chart.data.length ||
                !chart.layout ||
                typeof chart.layout !== 'object' ||
                Array.isArray(chart.layout) ||
                !chart.config ||
                typeof chart.config !== 'object' ||
                Array.isArray(chart.config)
            ) {
                throw new Error('Invalid chart specification');
            }
            try {
                await window.Plotly.newPlot(target, chart.data, chart.layout, {
                    ...chart.config,
                    responsive: true,
                });
            } finally {
                if (target !== plot) purge();
            }
        };
        await Promise.race([render(), deadline]);
        plot.setAttribute('data-load-ready', '');
        feedback.hidden = true;
    } catch (error) {
        // A timed-out Plotly operation can still finish. Detach its target so it
        // cannot overwrite a later retry, and release its listeners/resources.
        plot = emptyPlot.cloneNode(false);
        target.parentNode.replaceChild(plot, target);
        purge();
        statusMessage.textContent = 'Unable to load this curve.';
        retry.hidden = false;
    } finally {
        window.clearTimeout(timer);
        feedback.removeAttribute('data-pending');
        plot.setAttribute('aria-busy', 'false');
        drawing = false;
    }
}

if (validCurve) {
    retry.addEventListener('click', drawCurve);
    drawCurve();
} else {
    statusMessage.textContent = 'This curve could not be found.';
    feedback.removeAttribute('data-pending');
    plot.setAttribute('aria-busy', 'false');
}
