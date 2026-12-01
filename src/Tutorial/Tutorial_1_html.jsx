import React from 'react';
const __html = require('./tutorial1.html.js');
const template = { __html: __html };

function Tutorial1Html() {
    return (
        <div className="screen-share">
            <span dangerouslySetInnerHTML={template} />
        </div>
    );
}
export default Tutorial1Html;

//test
