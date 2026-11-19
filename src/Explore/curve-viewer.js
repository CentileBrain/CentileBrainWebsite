const plot = document.getElementById('plot');
const feedback = document.getElementById('feedback');
const statusMessage = document.getElementById('status');
const retry = document.getElementById('retry');
const curve = new URLSearchParams(window.location.search).get('curve') || '';
const file = /^(sv|ct|ca)\/(?:female|male)Centile\/([1-9][0-9]?)\.json\.gz$/.exec(curve);
const validCurve = file && Number(file[2]) <= (file[1] === 'sv' ? 14 : 68);

async function drawCurve() {
    feedback.hidden = false;
    retry.hidden = true;
    statusMessage.textContent = 'Loading curve…';
    plot.setAttribute('aria-busy', 'true');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch(curve, { signal: controller.signal });
        if (!response.ok) {
            throw new Error('Unable to fetch the curve');
        }
        const bytes = await response.arrayBuffer();
        const chart = JSON.parse(window.pako.ungzip(new Uint8Array(bytes), { to: 'string' }));
        await window.Plotly.newPlot(plot, chart.data, chart.layout, { ...chart.config, responsive: true });
        feedback.hidden = true;
    } catch {
        statusMessage.textContent = 'Unable to load this curve.';
        retry.hidden = false;
    } finally {
        window.clearTimeout(timer);
        plot.setAttribute('aria-busy', 'false');
    }
}

if (validCurve) {
    retry.addEventListener('click', drawCurve);
    drawCurve();
} else {
    statusMessage.textContent = 'This curve could not be found.';
    plot.setAttribute('aria-busy', 'false');
}
