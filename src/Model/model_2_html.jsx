import React from 'react';
const __html = require('./model2.html.js');
const template = { __html: __html };

function Model2Html() {
    return (
        <div className="screen-share">
            <span dangerouslySetInnerHTML={template} />
        </div>
    );
}
export default Model2Html;
