import './brainAge.css';

import MenuItem from '@material-ui/core/MenuItem';
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import ToolCalculator from '../ToolCalculator';
import ToolSelect from '../ToolSelect';

const calculatorHost = 'https://cb-brainage.shinyapps.io';

export default function BrainAgeModel2Page() {
    const [gender, setGender] = useState('');
    const [age, setAge] = useState('');
    const calculatorUrl = gender && age ? calculatorHost + '/brainAGE-' + gender + '-' + age + '/' : '';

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
                    <ToolSelect
                        id="brainage-age"
                        label="Select Age"
                        value={age}
                        onChange={event => setAge(event.target.value)}
                    >
                        <MenuItem value="1234">5&le;age&le;40 years</MenuItem>
                        <MenuItem value="56789">40&lt;age&le;90 years</MenuItem>
                    </ToolSelect>
                </div>
                <ToolCalculator
                    title="Global BrainAGE calculator"
                    url={calculatorUrl}
                    preconnect={calculatorHost}
                    emptyMessage={'Select a sex and an age range to open the calculator.'}
                />
            </main>
        </div>
    );
}
