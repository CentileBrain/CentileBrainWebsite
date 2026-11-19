import React from 'react';

const measureFolders = { volumes: 'sv', thickness: 'ct', area: 'ca' };
const volumeRegions = [
    'thalamus',
    'caudate',
    'putamen',
    'pallidum',
    'hippocampus',
    'amygdala',
    'nucleusaccumbens',
];

export function getCurveUrls({ gender, morphometric, value, thickness, area, MFPCurve }) {
    if (!Object.prototype.hasOwnProperty.call(measureFolders, morphometric) ||
        (gender !== 'female' && gender !== 'male')) {
        return [];
    }
    const folder = measureFolders[morphometric];

    const volume = morphometric === 'volumes';
    const region = volume
        ? volumeRegions.indexOf(value) + 1
        : Number(morphometric === 'thickness' ? thickness : area);
    if (!Number.isInteger(region) || region < 1 || region > (volume ? volumeRegions.length : 34)) {
        return [];
    }

    const files = volume ? [2 * region - 1, 2 * region] : [region, region + 34];
    const variant = MFPCurve ? 'MFP' : 'Centile';
    return files.map(file => {
        const path = folder + '/' + gender + variant + '/' + file;
        return MFPCurve
            ? './curves/' + path + '.png'
            : './curves/index.html?curve=' + encodeURIComponent(path + '.json.gz');
    });
}

export default function Graphs(props) {
    const urls = getCurveUrls(props);
    if (!urls.length) {
        return (
            <div className="tool-panel tool-reveal-next">
                <p className="tool-empty">Select a sex, a measure, and a region to display the curves.</p>
            </div>
        );
    }

    return (
        <div className="tool-figure-grid">
            {urls.map((url, index) => {
                const title = index === 0 ? 'Left hemisphere' : 'Right hemisphere';
                return (
                    <figure
                        key={url}
                        className={'tool-panel tool-plot ' + (index === 0 ? 'tool-reveal' : 'tool-reveal-next')}
                    >
                        <figcaption>{title}</figcaption>
                        {props.MFPCurve ? (
                            <img src={url} alt={title + ' MFP regression curve'} />
                        ) : (
                            <iframe
                                className="tool-plot-frame"
                                src={url}
                                title={title + ' centile curves'}
                                width="100%"
                                height="450"
                            />
                        )}
                    </figure>
                );
            })}
        </div>
    );
}
