import { useForm } from '@inertiajs/react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { useEffect } from 'react';

export default function SpecialDayForm({ visible, onHide, institution, specialDay, onSuccess }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: '',
        description: '',
        date: null,
        is_holiday: false,
        is_active: true
    });

    useEffect(() => {
        if (specialDay) {
            setData({
                title: specialDay.title,
                description: specialDay.description || '',
                date: specialDay.date ? new Date(specialDay.date) : null,
                is_holiday: specialDay.is_holiday,
                is_active: specialDay.is_active
            });
        } else {
            reset();
        }
    }, [specialDay, visible]);

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (specialDay) {
            put(route('admin.institutions.special-days.update', [institution.id, specialDay.id]), {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onSuccess();
                }
            });
        } else {
            post(route('admin.institutions.special-days.store', institution.id), {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onSuccess();
                }
            });
        }
    };

    const renderFooter = () => (
        <div className="flex justify-end gap-2">
            <Button 
                label="İptal" 
                icon="pi pi-times" 
                onClick={onHide}
                className="p-button-text" 
                size="small"
            />
            <Button 
                label={specialDay ? 'Güncelle' : 'Kaydet'} 
                icon="pi pi-check" 
                onClick={handleSubmit}
                loading={processing}
                size="small"
            />
        </div>
    );

    return (
        <Dialog
            visible={visible}
            onHide={onHide}
            header={specialDay ? 'Özel Günü Düzenle' : 'Yeni Özel Gün'}
            footer={renderFooter}
            className="w-full md:w-2/3 lg:w-1/2"
        >
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-col gap-2">
                    <label htmlFor="date" className="font-medium">
                        Tarih
                    </label>
                    <Calendar
                        id="date"
                        value={data.date}
                        onChange={(e) => setData('date', e.value)}
                        dateFormat="dd/mm/yy"
                        className={classNames({ 'p-invalid': errors.date })}
                        showIcon
                    />
                    {errors.date && (
                        <small className="p-error">{errors.date}</small>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="title" className="font-medium">
                        Başlık
                    </label>
                    <InputText
                        id="title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        className={classNames({ 'p-invalid': errors.title })}
                    />
                    {errors.title && (
                        <small className="p-error">{errors.title}</small>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="description" className="font-medium">
                        Açıklama
                    </label>
                    <InputTextarea
                        id="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        rows={3}
                        className={classNames({ 'p-invalid': errors.description })}
                    />
                    {errors.description && (
                        <small className="p-error">{errors.description}</small>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        inputId="is_holiday"
                        checked={data.is_holiday}
                        onChange={(e) => setData('is_holiday', e.checked)}
                    />
                    <label htmlFor="is_holiday" className="cursor-pointer">
                        Tatil Günü
                    </label>
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        inputId="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.checked)}
                    />
                    <label htmlFor="is_active" className="cursor-pointer">
                        Aktif
                    </label>
                </div>
            </div>
        </Dialog>
    );
} 