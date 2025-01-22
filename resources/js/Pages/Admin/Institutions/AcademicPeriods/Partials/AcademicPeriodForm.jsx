import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { toast } from 'react-hot-toast';

export default function AcademicPeriodForm({ show, onHide, academicPeriod, institution }) {
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        start_date: '',
        end_date: '',
        is_active: true
    });

    useEffect(() => {
        if (show) {
            if (academicPeriod) {
                setData({
                    start_date: new Date(academicPeriod.start_date),
                    end_date: new Date(academicPeriod.end_date),
                    is_active: academicPeriod.is_active
                });
            } else {
                reset();
                setData('is_active', true);
            }
        }
    }, [show, academicPeriod]);

    const handleSubmit = (e) => {
        e.preventDefault();
        clearErrors();

        if (academicPeriod) {
            put(route('admin.institutions.academic-periods.update', [institution.id, academicPeriod.id]), {
                onSuccess: ({props}) => {
                   if(props.flash.error === null){
                        onHide();
                   }
                }
            });
        } else {
            post(route('admin.institutions.academic-periods.store', institution.id), {
                onSuccess: ({props}) => {
                    if(props.flash.error === null){
                         onHide();
                    }
                 }
            });
        }
    };

    const footer = (
        <div>
            <Button
                label="İptal"
                icon="pi pi-times"
                size="small"
                severity="secondary"
                onClick={onHide}
                className="mr-2"
            />
            <Button
                label={academicPeriod ? 'Güncelle' : 'Kaydet'}
                icon="pi pi-check"
                size="small"
                onClick={handleSubmit}
                loading={processing}
            />
        </div>
    );

    return (
        <Dialog
            visible={show}
            onHide={onHide}
            header={academicPeriod ? 'Akademik Dönem Düzenle' : 'Yeni Akademik Dönem'}
            footer={footer}
            style={{ width: '450px' }}
            modal
            className="p-fluid"
        >
            <div className="flex flex-col gap-4">
                <div className="field">
                    <label htmlFor="start_date" className="font-medium text-gray-600 dark:text-gray-300">
                        Başlangıç Tarihi
                    </label>
                    <Calendar
                        id="start_date"
                        value={data.start_date}
                        onChange={(e) => setData('start_date', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        className={errors.start_date ? 'p-invalid' : ''}
                    />
                    {errors.start_date && (
                        <small className="p-error">{errors.start_date}</small>
                    )}
                </div>

                <div className="field">
                    <label htmlFor="end_date" className="font-medium text-gray-600 dark:text-gray-300">
                        Bitiş Tarihi
                    </label>
                    <Calendar
                        id="end_date"
                        value={data.end_date}
                        onChange={(e) => setData('end_date', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        className={errors.end_date ? 'p-invalid' : ''}
                    />
                    {errors.end_date && (
                        <small className="p-error">{errors.end_date}</small>
                    )}
                </div>

                <div className="field-checkbox">
                    <Checkbox
                        id="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.checked)}
                    />
                    <label htmlFor="is_active" className="ml-2 font-medium text-gray-600 dark:text-gray-300">
                        Aktif
                    </label>
                </div>
            </div>
        </Dialog>
    );
} 