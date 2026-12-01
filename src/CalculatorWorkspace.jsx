import React from 'react';
import { matchPath } from 'react-router-dom';

import {
    BrainAgeControls,
    brainAgePages,
    useBrainAgeModel,
} from './BrainAge/BrainAgeModel';
import Header from './Home/Header';
import ModelNavigation from './Model/ModelNavigation';
import { NormativeControls, useNormativeModel } from './Model/ModelPage';
import RouteMotion from './RouteMotion';
import ToolCalculator from './ToolCalculator';
import { ToolSectionNavigation } from './ToolSection';

export function calculatorRouteIndex(pathname) {
    const index = brainAgePages.findIndex(({ path }) =>
        matchPath(pathname, { path, exact: true })
    );
    if (index !== -1) return index;
    return matchPath(pathname, { path: '/model', exact: true }) ? -1 : null;
}

// Keep one DOM host through both model families and, with startup preloading,
// every other website page. A hidden workspace must not duplicate navigation.
export default function CalculatorWorkspace({
    activeIndex,
    pageArrival,
    preloadCatalog,
}) {
    const visible = activeIndex !== null;
    const normative = activeIndex === -1;
    const modelSelection = useNormativeModel();
    const brainAgeSelection = useBrainAgeModel(activeIndex);
    const calculator = !visible
        ? {
              url: '',
              title: 'Preloaded calculators',
          }
        : normative
        ? {
              url: modelSelection.url,
              title: 'CentileBrain model calculator',
              preconnect: 'https://centilebrain-applications.shinyapps.io',
          }
        : {
              url: brainAgeSelection.url,
              title: brainAgeSelection.model.title,
              preconnect: brainAgeSelection.model.host,
              emptyMessage: brainAgeSelection.emptyMessage,
          };

    return (
        <div
            className="tool-page calculator-outlet"
            hidden={!visible}
            aria-hidden={visible ? undefined : true}
        >
            {visible && <Header />}
            {visible && !normative && (
                <ToolSectionNavigation
                    label="BrainAGE Models"
                    pages={brainAgePages}
                    activeIndex={activeIndex}
                />
            )}
            <RouteMotion pageArrival={pageArrival}>
                <main
                    className={
                        normative
                            ? 'tool-workspace model-workspace'
                            : 'tool-workspace'
                    }
                    aria-label={normative ? 'CentileBrain Models' : undefined}
                >
                    {visible && normative && <ModelNavigation />}
                    <div
                        className={normative ? 'model-surface' : 'brainage-surface'}
                    >
                        {visible &&
                            (normative ? (
                                <NormativeControls selection={modelSelection} />
                            ) : (
                                <BrainAgeControls selection={brainAgeSelection} />
                            ))}
                        <ToolCalculator
                            {...calculator}
                            preloadCatalog={preloadCatalog}
                        />
                    </div>
                </main>
            </RouteMotion>
        </div>
    );
}
