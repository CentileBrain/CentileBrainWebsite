import './explore.css';

import { FormControlLabel, MenuItem, Switch } from '@material-ui/core';
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import ToolSelect from '../ToolSelect';
import Graphs from './Graphs';

export default function ExplorePage2() {
    const [gender, setGender] = useState('');
    const [morphometric, setMorphometric] = useState('');
    const [volumes, setVolumes] = useState('');
    const [thickness, setThickness] = useState('');
    const [area, setArea] = useState('');
    const [MFPCurve, setMFPCurve] = useState(false);

    return (
        <div className="tool-page">
            <Header />
            <nav className="tool-navigation">
                <NavLink exact to="/explore">
                    <span>CentileBrain Data Vault</span>
                </NavLink>
                <NavLink exact to="/explore2">
                    <span>Visualize Regional Age-Related Curves</span>
                </NavLink>
            </nav>
            <main className="tool-workspace">
                <div className="tool-panel tool-curve-controls tool-reveal">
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
                        <MenuItem value={'volumes'}>
                            Regional Subcortical Volumes
                        </MenuItem>
                        <MenuItem value={'thickness'}>
                            Regional Cortical Thickness
                        </MenuItem>
                        <MenuItem value={'area'}>
                            Regional Cortical Area
                        </MenuItem>
                    </ToolSelect>
                    {morphometric && (
                        <div className="tool-region-filters">
                            <div hidden={morphometric !== 'volumes'}>
                                <ToolSelect
                                    id="volumes-select"
                                    label="Regional Subcortical Volumes"
                                    value={volumes}
                                    onChange={event => setVolumes(event.target.value)}
                                >
                                    <MenuItem value={'thalamus'}>Thalamus</MenuItem>
                                    <MenuItem value={'caudate'}>Caudate</MenuItem>
                                    <MenuItem value={'putamen'}>Putamen</MenuItem>
                                    <MenuItem value={'pallidum'}>Pallidum</MenuItem>
                                    <MenuItem value={'hippocampus'}>
                                        Hippocampus
                                    </MenuItem>
                                    <MenuItem value={'amygdala'}>Amygdala</MenuItem>
                                    <MenuItem value={'nucleusaccumbens'}>
                                        Nucleus Accumbens
                                    </MenuItem>
                                </ToolSelect>
                            </div>
                            <div hidden={morphometric !== 'thickness'}>
                                <ToolSelect
                                    id="thickness-select"
                                    label="Regional Cortical Thickness"
                                    value={thickness}
                                    onChange={event => setThickness(event.target.value)}
                                >
                                    <MenuItem value={'1'}>
                                        banks of the superior temporal sulcus
                                    </MenuItem>
                                    <MenuItem value={'2'}>
                                        caudal anterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'3'}>
                                        caudal middle frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'4'}>cuneus</MenuItem>
                                    <MenuItem value={'5'}>entorhinal cortex</MenuItem>
                                    <MenuItem value={'6'}>fusiform</MenuItem>
                                    <MenuItem value={'7'}>
                                        inferior parietal cortex
                                    </MenuItem>
                                    <MenuItem value={'8'}>
                                        inferior temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'9'}>
                                        isthmus cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'10'}>
                                        lateral occipital cortex
                                    </MenuItem>
                                    <MenuItem value={'11'}>
                                        lateral orbitofrontal cortex
                                    </MenuItem>
                                    <MenuItem value={'12'}>lingual cortex</MenuItem>
                                    <MenuItem value={'13'}>
                                        medial orbitofrontal cortex
                                    </MenuItem>
                                    <MenuItem value={'14'}>
                                        middle temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'15'}>
                                        parahippocampal cortex
                                    </MenuItem>
                                    <MenuItem value={'16'}>paracentral cortex</MenuItem>
                                    <MenuItem value={'17'}>pars opercularis</MenuItem>
                                    <MenuItem value={'18'}>pars orbitalis</MenuItem>
                                    <MenuItem value={'19'}>pars triangularis</MenuItem>
                                    <MenuItem value={'20'}>
                                        pericalcarine cortex
                                    </MenuItem>
                                    <MenuItem value={'21'}>postcentral cortex</MenuItem>
                                    <MenuItem value={'22'}>
                                        posterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'23'}>precentral cortex</MenuItem>
                                    <MenuItem value={'24'}>precuneus</MenuItem>
                                    <MenuItem value={'25'}>
                                        rostral anterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'26'}>
                                        rostral middle frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'27'}>
                                        superior frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'28'}>
                                        superior parietal cortex
                                    </MenuItem>
                                    <MenuItem value={'29'}>
                                        superior temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'30'}>
                                        supramarginal cortex
                                    </MenuItem>
                                    <MenuItem value={'31'}>frontal pole</MenuItem>
                                    <MenuItem value={'32'}>temporal pole</MenuItem>
                                    <MenuItem value={'33'}>
                                        transverse temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'34'}>insula</MenuItem>
                                </ToolSelect>
                            </div>
                            <div hidden={morphometric !== 'area'}>
                                <ToolSelect
                                    id="area-select"
                                    label="Regional Cortical Area"
                                    value={area}
                                    onChange={event => setArea(event.target.value)}
                                >
                                    <MenuItem value={'1'}>
                                        banks of the superior temporal sulcus
                                    </MenuItem>
                                    <MenuItem value={'2'}>
                                        caudal anterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'3'}>
                                        caudal middle frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'4'}>cuneus</MenuItem>
                                    <MenuItem value={'5'}>entorhinal cortex</MenuItem>
                                    <MenuItem value={'6'}>fusiform</MenuItem>
                                    <MenuItem value={'7'}>
                                        inferior parietal cortex
                                    </MenuItem>
                                    <MenuItem value={'8'}>
                                        inferior temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'9'}>
                                        isthmus cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'10'}>
                                        lateral occipital cortex
                                    </MenuItem>
                                    <MenuItem value={'11'}>
                                        lateral orbitofrontal cortex
                                    </MenuItem>
                                    <MenuItem value={'12'}>lingual cortex</MenuItem>
                                    <MenuItem value={'13'}>
                                        medial orbitofrontal cortex
                                    </MenuItem>
                                    <MenuItem value={'14'}>
                                        middle temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'15'}>
                                        parahippocampal cortex
                                    </MenuItem>
                                    <MenuItem value={'16'}>paracentral cortex</MenuItem>
                                    <MenuItem value={'17'}>pars opercularis</MenuItem>
                                    <MenuItem value={'18'}>pars orbitalis</MenuItem>
                                    <MenuItem value={'19'}>pars triangularis</MenuItem>
                                    <MenuItem value={'20'}>
                                        pericalcarine cortex
                                    </MenuItem>
                                    <MenuItem value={'21'}>postcentral cortex</MenuItem>
                                    <MenuItem value={'22'}>
                                        posterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'23'}>precentral cortex</MenuItem>
                                    <MenuItem value={'24'}>precuneus</MenuItem>
                                    <MenuItem value={'25'}>
                                        rostral anterior cingulate cortex
                                    </MenuItem>
                                    <MenuItem value={'26'}>
                                        rostral middle frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'27'}>
                                        superior frontal cortex
                                    </MenuItem>
                                    <MenuItem value={'28'}>
                                        superior parietal cortex
                                    </MenuItem>
                                    <MenuItem value={'29'}>
                                        superior temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'30'}>
                                        supramarginal cortex
                                    </MenuItem>
                                    <MenuItem value={'31'}>frontal pole</MenuItem>
                                    <MenuItem value={'32'}>temporal pole</MenuItem>
                                    <MenuItem value={'33'}>
                                        transverse temporal cortex
                                    </MenuItem>
                                    <MenuItem value={'34'}>insula</MenuItem>
                                </ToolSelect>
                            </div>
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
                    value={volumes}
                    thickness={thickness}
                    area={area}
                    MFPCurve={MFPCurve}
                    morphometric={morphometric}
                />
            </main>
        </div>
    );
}
