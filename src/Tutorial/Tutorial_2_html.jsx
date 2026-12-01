import React from 'react';
const __html = require('./tutorial2.html.js');
const template = { __html: __html };

function Tutorial2Html() {
    return (
        <div className="screen-share">
            <span dangerouslySetInnerHTML={template} />
        </div>
    );
}
export default Tutorial2Html;
