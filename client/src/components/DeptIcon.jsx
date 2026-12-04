'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { Monitor, Zap, HardHat, Briefcase, LayoutGrid } from 'lucide-react';
/** Maps a department to its themed lucide icon (CSE/EEE/CIVIL/BBA). */
export function DeptIcon({ dept, className, style, }) {
    const props = { className, style, 'aria-hidden': true };
    switch (dept.icon) {
        case 'monitor':
            return _jsx(Monitor, { ...props });
        case 'zap':
            return _jsx(Zap, { ...props });
        case 'hard-hat':
            return _jsx(HardHat, { ...props });
        case 'briefcase':
            return _jsx(Briefcase, { ...props });
        default:
            return _jsx(LayoutGrid, { ...props });
    }
}
