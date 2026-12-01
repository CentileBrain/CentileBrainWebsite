import React from 'react';
const __html = require('./tutorial4.html.js');
const template = { __html: __html };

function Tutorial4Html() {
    return (
        <div className="screen-share">
            <span dangerouslySetInnerHTML={template} />
        </div>
    );
}
export default Tutorial4Html;
