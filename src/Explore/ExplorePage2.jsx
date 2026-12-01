import './explore.css';

import FormControlLabel from '@material-ui/core/FormControlLabel';
import MenuItem from '@material-ui/core/MenuItem';
import Switch from '@material-ui/core/Switch';
import React, { useState } from 'react';

import ToolSelect from '../ToolSelect';
import Graphs from './Graphs';

const volumeOptions = [
    ['thalamus', 'Thalamus'],
    ['caudate', 'Caudate'],
    ['putamen', 'Putamen'],
    ['pallidum', 'Pallidum'],
    ['hippocampus', 'Hippocampus'],
    ['amygdala', 'Amygdala'],
    ['nucleusaccumbens', 'Nucleus Accumbens'],
].map(([value, label]) => (
    <MenuItem disableRipple key={value} value={value}>
        {label}
    </MenuItem>
));

const corticalOptions = [
    'banks of the superior temporal sulcus',
    'caudal anterior cingulate cortex',
    'caudal middle frontal cortex',
    'cuneus',
    'entorhinal cortex',
    'fusiform',
    'inferior parietal cortex',
    'inferior temporal cortex',
    'isthmus cingulate cortex',
    'lateral occipital cortex',
    'lateral orbitofrontal cortex',
    'lingual cortex',
    'medial orbitofrontal cortex',
    'middle temporal cortex',
    'parahippocampal cortex',
    'paracentral cortex',
    'pars opercularis',
    'pars orbitalis',
    'pars triangularis',
    'pericalcarine cortex',
    'postcentral cortex',
    'posterior cingulate cortex',
    'precentral cortex',
    'precuneus',
    'rostral anterior cingulate cortex',
    'rostral middle frontal cortex',
    'superior frontal cortex',
    'superior parietal cortex',
    'superior temporal cortex',
    'supramarginal cortex',
    'frontal pole',
    'temporal pole',
    'transverse temporal cortex',
    'insula',
].map((label, index) => (
    <MenuItem disableRipple key={label} value={String(index + 1)}>
        {label}
    </MenuItem>
));

const measures = [
    { id: 'volumes', label: 'Regional Subcortical Volumes', options: volumeOptions },
    {
        id: 'thickness',
        label: 'Regional Cortical Thickness',
        options: corticalOptions,
    },
    { id: 'area', label: 'Regional Cortical Area', options: corticalOptions },
];
const measureOptions = measures.map(({ id, label }) => (
    <MenuItem disableRipple key={id} value={id}>
        {label}
    </MenuItem>
));

export default function ExplorePage2() {
    const [gender, setGender] = useState('');
    const [morphometric, setMorphometric] = useState('');
    const [regions, setRegions] = useState({ volumes: '', thickness: '', area: '' });
    const [MFPCurve, setMFPCurve] = useState(false);
    const measure = measures.find(({ id }) => id === morphometric);

    return (
        <main className="tool-workspace">
            <div
                className="tool-panel tool-curve-controls site-hover-card"
                data-scroll-reveal=""
            >
                <ToolSelect
                    id="gender-select"
                    label="Select Sex"
                    value={gender}
                    onChange={event => setGender(event.target.value)}
                >
                    <MenuItem value={'female'}>Female</MenuItem>
                    <MenuItem value={'male'}>Male</MenuItem>
                </ToolSelect>
                <ToolSelect
                    id="MM-select"
                    label="Select Morphometric Measure"
                    value={morphometric}
                    onChange={event => setMorphometric(event.target.value)}
                >
                    {measureOptions}
                </ToolSelect>
                {measure && (
                    <div className="tool-region-filters">
                        <ToolSelect
                            key={measure.id}
                            id={measure.id + '-select'}
                            label={measure.label}
                            value={regions[measure.id]}
                            onChange={event => {
                                const region = event.target.value;
                                setRegions(previous => ({
                                    ...previous,
                                    [measure.id]: region,
                                }));
                            }}
                        >
                            {measure.options}
                        </ToolSelect>
                    </div>
                )}
                <fieldset className="tool-field tool-curve-options">
                    <legend>Curves</legend>
                    <div className="tool-switch-options">
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={!MFPCurve}
                                    onChange={() => setMFPCurve(false)}
                                    color="primary"
                                    name="centile"
                                />
                            }
                            label="Centile Curves"
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={MFPCurve}
                                    onChange={() => setMFPCurve(true)}
                                    color="primary"
                                    name="mfp"
                                />
                            }
                            label="MFP Regression"
                        />
                    </div>
                </fieldset>
            </div>
            <Graphs
                gender={gender}
                value={regions.volumes}
                thickness={regions.thickness}
                area={regions.area}
                MFPCurve={MFPCurve}
                morphometric={morphometric}
            />
        </main>
    );
}
