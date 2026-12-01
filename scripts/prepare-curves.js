const fs = require('fs');
const path = require('path');
const { gzipSync } = require('zlib');

const repository = path.resolve(__dirname, '..');
const explore = path.join(repository, 'src/Explore');
const sourceDir = path.join(explore, 'data');
const exporterModified = fs.statSync(__filename).mtimeMs;
const chartCounts = { sv: 14, ct: 68, ca: 68 };

function extractPlot(html, file) {
    const marker = html.indexOf('<script type="application/json" data-for=');
    const start = marker < 0 ? -1 : html.indexOf('>', marker);
    const end = start < 0 ? -1 : html.indexOf('</script>', start);
    if (end < 0) {
        throw new Error('Missing plot metadata in ' + file);
    }
    const widget = JSON.parse(html.slice(start + 1, end));
    const { data, layout, config } = widget.x || {};
    if (!Array.isArray(data) || !data.length || !layout || !config) {
        throw new Error('Invalid plot specification in ' + file);
    }
    return { data, layout, config };
}

function updateFile(source, target, makeContents, revision = 0) {
    const modified = Math.max(fs.statSync(source).mtimeMs, revision);
    const current = fs.statSync(target, { throwIfNoEntry: false });
    if (current && current.mtimeMs >= modified) {
        return;
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const pending = target + '.' + process.pid + '.tmp';
    try {
        fs.writeFileSync(pending, makeContents(source));
        fs.renameSync(pending, target);
    } finally {
        fs.rmSync(pending, { force: true });
    }
}

function prepareCurves(output) {
    for (const [measure, count] of Object.entries(chartCounts)) {
        for (const sex of ['female', 'male']) {
            for (let number = 1; number <= count; number++) {
                const sourcePlot = path.join(sourceDir, measure, sex + 'Centile', number + '.html');
                const targetPlot = path.join(output, measure, sex + 'Centile', number + '.json.gz');
                updateFile(sourcePlot, targetPlot, filename => {
                    const plot = extractPlot(fs.readFileSync(filename, 'utf8'), filename);
                    return gzipSync(JSON.stringify(plot), { level: 6 });
                }, exporterModified);

                const imagePath = path.join(measure, sex + 'MFP', number + '.png');
                updateFile(path.join(sourceDir, imagePath), path.join(output, imagePath), fs.readFileSync);
            }
        }
    }

    const viewerAssets = {
        'index.html': path.join(explore, 'curve-viewer.html'),
        'viewer.js': path.join(explore, 'curve-viewer.js'),
        'site-loading.css': path.join(repository, 'src/site-loading.css'),
        'control-motion.css': path.join(repository, 'src/control-motion.css'),
        'plotly.min.js': require.resolve('plotly.js/dist/plotly-basic.min.js'),
        'inflate.min.js': require.resolve('pako/dist/pako_inflate.min.js'),
    };
    for (const [name, source] of Object.entries(viewerAssets)) {
        updateFile(source, path.join(output, name), fs.readFileSync);
    }
}

if (require.main === module) {
    const output = path.resolve(repository, process.argv[2] || 'curves');
    prepareCurves(output);
    process.stdout.write('Prepared 300 interactive curves and 300 regression images.\n');
}

module.exports = { extractPlot, prepareCurves };
