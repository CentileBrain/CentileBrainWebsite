export const sexes = ['female', 'male'];

export const normativeMeasures = [
    {
        id: 'volumes',
        label: 'Subcortical Volume',
        model: 'SV',
        host: 'https://centilebrain-app.shinyapps.io',
    },
    {
        id: 'thickness',
        label: 'Cortical Thickness',
        model: 'CT',
        host: 'https://centilebrain-applications.shinyapps.io',
    },
    {
        id: 'area',
        label: 'Surface Area',
        model: 'SA',
        host: 'https://centilebrain-app.shinyapps.io',
    },
];

export function normativeUrl(measure, sex) {
    return measure.host + '/' + measure.model + '-' + sex.toUpperCase() + '/';
}

export const brainAgePages = [
    {
        path: '/brainAge_developmental',
        group: 'developmental',
        label: 'Generate Developmental Global-BrainAGE for your sample',
        title: 'Developmental Global BrainAGE calculator',
        host: 'https://brainage.shinyapps.io',
        app: sex => sex,
        emptyMessage: 'Select a sex to open the calculator.',
    },
    {
        path: '/brainAge_global',
        group: 'global',
        label: 'Generate Global-BrainAGE for your sample',
        title: 'Global BrainAGE calculator',
        host: 'https://cb-brainage.shinyapps.io',
        app: (sex, age) => 'brainAGE-' + sex + '-' + age,
        ages: [
            ['1234', '5≤age≤40 years'],
            ['56789', '40<age≤90 years'],
        ],
        emptyMessage: 'Select a sex and an age range to open the calculator.',
    },
    {
        path: '/brainAge_network',
        group: 'network',
        label: 'Generate Network-BrainAGE for your sample',
        title: 'Network BrainAGE calculator',
        host: 'https://cb-network-brainage.shinyapps.io',
        app: (sex, age) => sex + '_' + age,
        ages: [
            ['young', '3≤age<40 years'],
            ['old', '40≤age<92 years'],
        ],
        beforeSex: 'Select a sex to see the available age ranges.',
        emptyMessage: 'Select an age range to open the calculator.',
    },
];

export function brainAgeUrl(model, sex, age) {
    return sex && (!model.ages || age)
        ? model.host + '/' + model.app(sex, age) + '/'
        : '';
}

// Both the selectors and the startup queue use this registry. Adding a model
// to either family automatically includes every supported sex and age variant.
export const calculatorCatalog = [
    ...normativeMeasures.flatMap(measure =>
        sexes.map(sex => ({
            url: normativeUrl(measure, sex),
            origin: measure.host,
            group: 'normative',
            title: measure.label + ' — ' + sex,
        }))
    ),
    ...brainAgePages.flatMap(model =>
        sexes.flatMap(sex =>
            (model.ages || [['', '']]).map(([age, label]) => ({
                url: brainAgeUrl(model, sex, age),
                origin: model.host,
                group: model.group,
                title: model.title + ' — ' + sex + (label ? ', ' + label : ''),
            }))
        )
    ),
];
