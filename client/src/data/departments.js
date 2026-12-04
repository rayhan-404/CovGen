export const DEPARTMENTS = [
    {
        key: 'CSE',
        short: 'CSE',
        label: 'Department of CSE',
        icon: 'monitor',
        color: '#E8551E',
        colorDark: '#D84315',
        tint: '#FDF0E9',
        ghost: '#E8551E',
    },
    {
        key: 'EEE',
        short: 'EEE',
        label: 'Department of EEE',
        icon: 'zap',
        color: '#1D5C46',
        colorDark: '#164B39',
        tint: '#EAF2EE',
        ghost: '#1D5C46',
    },
    {
        key: 'CIVIL',
        short: 'CIVL',
        label: 'Department of Civil Engineering',
        icon: 'hard-hat',
        color: '#2E7E7B',
        colorDark: '#256B68',
        tint: '#E8F1F0',
        ghost: '#2E7E7B',
    },
    {
        key: 'BBA',
        short: 'BBA',
        label: 'Department of BBA',
        icon: 'briefcase',
        color: '#A16207',
        colorDark: '#8A5206',
        tint: '#FAF3E3',
        ghost: '#A16207',
    },
];
export const DEPT_KEYS = DEPARTMENTS.map((d) => d.key);
/** Full formal department line used on cover pages. */
export const DEPT_FULL_NAMES = {
    CSE: 'Department of Computer Science and Engineering',
    EEE: 'Department of Electrical and Electronic Engineering',
    CIVIL: 'Department of Civil Engineering',
    BBA: 'Department of Business Administration',
};
export function getDept(key) {
    return (DEPARTMENTS.find((d) => d.key === key) || {
        key: 'ALL',
        short: 'ALL',
        label: 'All Departments',
        icon: 'layout-grid',
        color: '#E8551E',
        colorDark: '#D84315',
        tint: '#FDF0E9',
        ghost: '#E8551E',
    });
}
