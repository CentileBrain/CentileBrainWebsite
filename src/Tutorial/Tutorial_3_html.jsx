import React from 'react';
const __html = require('./tutorial3.html.js');
const template = { __html: __html };

function Tutorial3Html() {
    return (
        <div className="screen-share">
            <span dangerouslySetInnerHTML={template} />
        </div>
    );
}
export default Tutorial3Html;
