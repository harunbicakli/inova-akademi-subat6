import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { classNames } from 'primereact/utils';
import { gradeOptions } from '@/Utils/gradeOptions';

export default function GradeSelect({ value, onChange, error, className, hideLabel = false, multiple = false }) {
    const SelectComponent = multiple ? MultiSelect : Dropdown;

    return (
        <div className="flex flex-col gap-2">
            {!hideLabel && <label htmlFor="grade">{multiple ? "Sınıflar" : "Sınıf"}</label>}
            <SelectComponent
                id="grade"
                value={value}
                options={gradeOptions} 
                onChange={onChange}
                placeholder={multiple ? "Sınıfları Seçin" : "Sınıf Seçin"}
                className={classNames('w-full', { 'p-invalid': error }, className)}
                display={multiple ? "chip" : undefined}
            />
            {error && <small className="text-red-500">{error}</small>}
        </div>
    );
} 