import Button from '@material-ui/core/Button';
import ButtonGroup from '@material-ui/core/ButtonGroup';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Switch from '@material-ui/core/Switch';
import React, { useState } from 'react';

import { normativeMeasures as measures, normativeUrl } from '../calculatorCatalog';
import Header from '../Home/Header';
import ToolCalculator from '../ToolCalculator';
import ModelNavigation from './ModelNavigation';

export function useNormativeModel() {
    const [measure, setMeasure] = useState(measures[0]);
    const [female, setFemale] = useState(true);
    const url = normativeUrl(measure, female ? 'female' : 'male');
    return { measure, setMeasure, female, setFemale, url };
}

export function NormativeControls({ selection }) {
    const { measure, setMeasure, female, setFemale } = selection;

    return (
        <div
            className="tool-model-controls site-enter"
            style={{ '--motion-order': 1 }}
        >
            <ButtonGroup
                className="model-options"
                style={{ '--model-segment': measures.indexOf(measure) }}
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
            <div
                className="tool-sex-options"
                role="group"
                aria-labelledby="model-sex-label"
            >
                <span className="model-sex-label" id="model-sex-label">
                    Sex
                </span>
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
    );
}

export default function ModelPage() {
    const selection = useNormativeModel();

    return (
        <div className="tool-page">
            <Header />

            <main
                className="tool-workspace model-workspace"
                aria-label="CentileBrain Models"
            >
                <ModelNavigation />
                <div className="model-surface">
                    <NormativeControls selection={selection} />
                    <ToolCalculator
                        title="CentileBrain model calculator"
                        url={selection.url}
                        preconnect="https://centilebrain-applications.shinyapps.io"
                    />
                </div>
            </main>
        </div>
    );
}
