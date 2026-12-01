import './test.css';

import MenuItem from '@material-ui/core/MenuItem';
import React, { useState } from 'react';

import { brainAgePages, brainAgeUrl } from '../calculatorCatalog';
import ToolCalculator from '../ToolCalculator';
import ToolSelect from '../ToolSelect';

export { brainAgePages };

const emptySelection = { sex: '', age: '' };

export function useBrainAgeModel(activeIndex) {
    const model = brainAgePages[activeIndex];
    const [selection, setSelection] = useState(() => ({ model, ...emptySelection }));
    const activeSelection =
        selection.model === model ? selection : { model, ...emptySelection };
    if (activeSelection !== selection) setSelection(activeSelection);
    if (!model) return null;

    const { sex, age } = activeSelection;
    const showAge = model.ages && (sex || !model.beforeSex);
    const url = brainAgeUrl(model, sex, age);

    function choose(field, value) {
        setSelection(current =>
            current.model === model ? { ...current, [field]: value } : current
        );
    }

    return {
        model,
        sex,
        age,
        showAge,
        choose,
        url,
        emptyMessage: !sex && model.beforeSex ? model.beforeSex : model.emptyMessage,
    };
}

export function BrainAgeControls({ selection }) {
    const { model, sex, age, showAge, choose } = selection;
    return (
        <div
            className="tool-panel tool-brainage-controls site-hover-card"
            key={model.path}
        >
            <ToolSelect
                id="brainage-sex"
                label="Select Sex"
                value={sex}
                onChange={event => choose('sex', event.target.value)}
            >
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="male">Male</MenuItem>
            </ToolSelect>
            {showAge && (
                <ToolSelect
                    id="brainage-age"
                    label="Select Age"
                    value={age}
                    onChange={event => choose('age', event.target.value)}
                >
                    {model.ages.map(([value, label]) => (
                        <MenuItem key={value} value={value}>
                            {label}
                        </MenuItem>
                    ))}
                </ToolSelect>
            )}
        </div>
    );
}

export default function BrainAgeModelPage({ activeIndex }) {
    const selection = useBrainAgeModel(activeIndex);
    if (!selection) return null;
    return (
        <main className="tool-workspace">
            <BrainAgeControls selection={selection} />
            <ToolCalculator
                title={selection.model.title}
                url={selection.url}
                preconnect={selection.model.host}
                emptyMessage={selection.emptyMessage}
            />
        </main>
    );
}
