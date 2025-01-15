export const GRADE_MIN = 9;
export const GRADE_MAX = 12;

export const gradeOptions = [
    { label: '9. Sınıf', value: 9 },
    { label: '10. Sınıf', value: 10 },
    { label: '11. Sınıf', value: 11 },
    { label: '12. Sınıf', value: 12 }
];

export const getGradeLabel = (value) => {
    return gradeOptions.find(option => option.value === value)?.label || '';
}; 