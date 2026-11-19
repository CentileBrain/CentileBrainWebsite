import { Button, ButtonGroup, FormControlLabel, Switch } from '@material-ui/core';
import React, { useState } from 'react';

import Header from '../Home/Header';
import ToolCalculator from '../ToolCalculator';
import ModelNavigation from './ModelNavigation';

const measures = [
    { id: 'volumes', label: 'Subcortical Volume', model: 'SV', host: 'centilebrain-app' },
    { id: 'thickness', label: 'Cortical Thickness', model: 'CT', host: 'centilebrain-applications' },
    { id: 'area', label: 'Surface Area', model: 'SA', host: 'centilebrain-app' },
];

export default function ModelPage() {
    const [measure, setMeasure] = useState(measures[0]);
    const [female, setFemale] = useState(true);
    const calculatorUrl = 'https://' + measure.host + '.shinyapps.io/' +
        measure.model + '-' + (female ? 'FEMALE' : 'MALE') + '/';

    return (
        <div className="tool-page">
            <Header />

            <main className="tool-workspace model-workspace" aria-label="CentileBrain Models">
                <ModelNavigation />
                <div className="model-surface">
                    <div className="tool-model-controls">
                        <ButtonGroup
                            className="model-options"
                            variant="contained"
                            aria-label="Brain measurements"
                        >
                            {measures.map(option => (
                                <Button
                                    key={option.id}
                                    aria-pressed={measure === option}
                                    onClick={() => setMeasure(option)}
                                >
                                    {option.label}
                                </Button>
                            ))}
                        </ButtonGroup>
                        <div className="tool-sex-options" role="group" aria-labelledby="model-sex-label">
                            <span className="model-sex-label" id="model-sex-label">Sex</span>
                            <div className="tool-switch-options">
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={female}
                                            onChange={() => setFemale(true)}
                                            color="primary"
                                            name="female"
                                        />
                                    }
                                    label="Female"
                                />
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={!female}
                                            onChange={() => setFemale(false)}
                                            color="primary"
                                            name="male"
                                        />
                                    }
                                    label="Male"
                                />
                            </div>
                        </div>
                    </div>
                    <ToolCalculator
                        title="CentileBrain model calculator"
                        url={calculatorUrl}
                        preconnect="https://centilebrain-applications.shinyapps.io"
                    />
                </div>
            </main>
        </div>
    );
}
