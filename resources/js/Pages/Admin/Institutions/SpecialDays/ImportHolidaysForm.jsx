import { useForm } from '@inertiajs/react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { classNames } from 'primereact/utils';

export default function ImportHolidaysForm({ visible, onHide, institution, onSuccess }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        start_date: null,
        end_date: null
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        post(route('admin.institutions.special-days.import-holidays', institution.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSuccess();
            }
        });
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
                label="İçe Aktar" 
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
            header="Google Takvimden Tatil Günlerini İçe Aktar"
            footer={renderFooter}
            className="w-full md:w-2/3 lg:w-1/2"
        >
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-col gap-2">
                    <label htmlFor="start_date" className="font-medium">
                        Başlangıç Tarihi
                    </label>
                    <Calendar
                        id="start_date"
                        value={data.start_date}
                        onChange={(e) => setData('start_date', e.value)}
                        dateFormat="dd/mm/yy"
                        className={classNames({ 'p-invalid': errors.start_date })}
                        showIcon
                    />
                    {errors.start_date && (
                        <small className="p-error">{errors.start_date}</small>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="end_date" className="font-medium">
                        Bitiş Tarihi
                    </label>
                    <Calendar
                        id="end_date"
                        value={data.end_date}
                        onChange={(e) => setData('end_date', e.value)}
                        dateFormat="dd/mm/yy"
                        className={classNames({ 'p-invalid': errors.end_date })}
                        showIcon
                        minDate={data.start_date}
                    />
                    {errors.end_date && (
                        <small className="p-error">{errors.end_date}</small>
                    )}
                </div>
            </div>
        </Dialog>
    );
} 