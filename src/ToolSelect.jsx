import React from 'react';
import TextField from '@material-ui/core/TextField';

const selectMenuProps = {
    PaperProps: { className: 'tool-select-menu' },
};

export default function ToolSelect({ children, ...props }) {
    return (
        <TextField
            {...props}
            className="tool-select"
            fullWidth
            select
            size="small"
            variant="outlined"
            SelectProps={{ MenuProps: selectMenuProps }}
        >
            {children}
        </TextField>
    );
}
