import './model.css';

import React from 'react';
import { NavLink } from 'react-router-dom';

export default function ModelNavigation() {
    return (
        <nav
            className="model-navigation tool-navigation"
            aria-label="CentileBrain model tools"
        >
            <NavLink exact to="/model">
                Generate Normative Deviation Values for Your Data
            </NavLink>
        </nav>
    );
}
