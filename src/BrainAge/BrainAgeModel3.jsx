import './brainAge.css';
import './test.css';

import MenuItem from '@material-ui/core/MenuItem';
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import ToolCalculator from '../ToolCalculator';
import ToolSelect from '../ToolSelect';

const calculatorHost = 'https://cb-network-brainage.shinyapps.io';

export default function BrainAgeModel3Page() {
    const [gender, setGender] = useState('');
    const [age, setAge] = useState('');
    const calculatorUrl = gender && age ? calculatorHost + '/' + gender + '_' + age + '/' : '';

    return (
        <div className="tool-page">
            <Header />
            <nav className="custom-nav tool-navigation">
                <NavLink exact to="/brainAge_developmental">
                    <span>
                        Generate Developmental Global-BrainAGE for your sample
                    </span>
                </NavLink>
                <NavLink exact to="/brainAge_global">
                    <span>Generate Global-BrainAGE for your sample</span>
                </NavLink>
                <NavLink exact to="/brainAge_network">
                    <span>Generate Network-BrainAGE for your sample</span>
                </NavLink>
            </nav>
            <main className="tool-workspace">
                <div className="tool-panel tool-brainage-controls tool-reveal">
                    <ToolSelect
                        id="brainage-sex"
                        label="Select Sex"
                        value={gender}
                        onChange={event => setGender(event.target.value)}
                    >
                        <MenuItem value="female">Female</MenuItem>
                        <MenuItem value="male">Male</MenuItem>
                    </ToolSelect>
                    {gender && (
                        <ToolSelect
                            id="brainage-age"
                            label="Select Age"
                            value={age}
                            onChange={event => setAge(event.target.value)}
                        >
                            <MenuItem value="young">3&le;age&lt;40 years</MenuItem>
                            <MenuItem value="old">40&le;age&lt;92 years</MenuItem>
                        </ToolSelect>
                    )}
                </div>
                <ToolCalculator
                    title="Network BrainAGE calculator"
                    url={calculatorUrl}
                    preconnect={calculatorHost}
                    emptyMessage={gender ? 'Select an age range to open the calculator.' : 'Select a sex to see the available age ranges.'}
                />
            </main>
        </div>
    );
}
