import './brainAge.css';

import MenuItem from '@material-ui/core/MenuItem';
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

import Header from '../Home/Header';
import ToolCalculator from '../ToolCalculator';
import ToolSelect from '../ToolSelect';

const calculatorHost = 'https://brainage.shinyapps.io';

export default function BrainAgeModelPage() {
    const [gender, setGender] = useState('');
    const calculatorUrl = gender ? calculatorHost + '/' + gender + '/' : '';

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
                </div>
                <ToolCalculator
                    title="Developmental Global BrainAGE calculator"
                    url={calculatorUrl}
                    preconnect={calculatorHost}
                    emptyMessage={'Select a sex to open the calculator.'}
                />
            </main>
        </div>
    );
}
