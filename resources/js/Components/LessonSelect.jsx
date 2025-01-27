import { useEffect, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { ListBox } from 'primereact/listbox';
import { classNames } from 'primereact/utils';
import { getLessons } from '@/requests/lessons';

export default function LessonSelect({ 
    value, 
    onChange, 
    error, 
    className, 
    hideLabel = false, 
    multiple = false,
    listBox = false,
    getLessonState=false,
    ...props 
}) {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLessons = async () => {
            try {
                const response = await getLessons();
                if (getLessonState !== false) {
                    getLessonState(response.data);
                } 
                setOptions(response.data);
            } catch (error) {
                console.error('Dersler yüklenirken hata oluştu:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLessons();
    }, []);

    let SelectComponent;
    
    if (listBox) {
        SelectComponent = ListBox;
    } else if (multiple) {
        SelectComponent = MultiSelect;
    } else {
        SelectComponent = Dropdown;
    }

    const commonProps = {
        id: "lesson",
        value: value,
        onChange: onChange,
        options: options,
        optionLabel: "name",
        optionValue: "id",
        placeholder: multiple ? "Dersleri Seçin" : "Ders Seçin",
        className: classNames('w-full', { 'p-invalid': error }, className),
        loading: loading,
        ...props
    };

    // MultiSelect'e özel props
    if (multiple && !listBox) {
        commonProps.display = "chip";
    }

    return (
        <div className="flex flex-col gap-2">
            {!hideLabel && <label htmlFor="lesson">{multiple ? "Dersler" : "Ders"}</label>}
            <SelectComponent {...commonProps} />
            {error && <small className="text-red-500">{error}</small>}
        </div>
    );
} 