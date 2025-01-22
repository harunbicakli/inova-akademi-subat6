import { useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { useForm } from '@inertiajs/react';
import toast from 'react-hot-toast';

export default function WorkingDayForm({ show, onHide, day, institution, dayNames }) {
    const { data, setData, post, put, processing, reset, errors } = useForm({
        day_of_week: '',
        start_time: '',
        end_time: '',
        is_active: true
    });

    // Form resetleme
    useEffect(() => {
        if (show && day) {
            setData({
                day_of_week: day.day_of_week,
                start_time: day.start_time,
                end_time: day.end_time,
                is_active: day.is_active
            });
        } else {
            reset();
        }
    }, [show, day]);

    // Gün seçeneklerini hazırla
    const dayOptions = Object.entries(dayNames)
        .filter(([value]) => {
            // Eğer düzenleme modundaysa, mevcut günü filtreden çıkar
            if (day) return true;
            // Yeni gün ekleme modunda, zaten ekli olan günleri filtrele
            return !institution.working_days.some(wd => wd.day_of_week === parseInt(value));
        })
        .map(([value, label]) => ({
            value: parseInt(value),
            label
        }));

    // Form gönderme
    const handleSubmit = (e) => {
        e.preventDefault();

        const submitData = {
            ...data,
            day_of_week: parseInt(data.day_of_week)
        };

        if (day) {
            put(route('admin.institutions.working-hours.days.update', {
                institution: institution.id,
                day: day.id
            }), submitData, {
                onSuccess: ({props}) => {
                    if(props.flash.error === null){
                        onHide();
                    }
                },
                onError: () => {
                    toast.error('Çalışma günü güncellenirken bir hata oluştu 😕');
                }
            });
        } else {
            post(route('admin.institutions.working-hours.days.store', {
                institution: institution.id
            }), submitData, {
                onSuccess: ({props}) => {
                    if(props.flash.error === null){
                        reset();
                        onHide();
                    }
                },
                onError: () => {
                    toast.error('Çalışma günü eklenirken bir hata oluştu 😕');
                }
            });
        }
    };

    return (
        <Dialog
            visible={show}
            onHide={onHide}
            header={day ? 'Çalışma Günü Düzenle' : 'Yeni Çalışma Günü'}
            modal
            className="p-fluid"
            style={{ width: '450px' }}
            footer={
                <div className="flex justify-end gap-2">
                    <Button 
                        label="İptal" 
                        icon="pi pi-times" 
                        onClick={onHide} 
                        className="p-button-text"
                        size="small"
                    />
                    <Button 
                        label={day ? 'Güncelle' : 'Ekle'}
                        icon="pi pi-check" 
                        onClick={handleSubmit}
                        loading={processing}
                        size="small"
                    />
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
                {/* Gün Seçimi */}
                <div className="field">
                    <label htmlFor="day_of_week">Gün</label>
                    <Dropdown
                        id="day_of_week"
                        value={data.day_of_week}
                        options={dayOptions}
                        onChange={e => setData('day_of_week', e.value)}
                        disabled={!!day}
                        className={errors.day_of_week ? 'p-invalid' : ''}
                    />
                    {errors.day_of_week && (
                        <small className="p-error">{errors.day_of_week}</small>
                    )}
                </div>

                {/* Başlangıç Saati */}
                <div className="field">
                    <label htmlFor="start_time">Başlangıç Saati</label>
                    <InputText
                        id="start_time"
                        type="time"
                        value={data.start_time}
                        onChange={e => setData('start_time', e.target.value)}
                        className={errors.start_time ? 'p-invalid' : ''}
                    />
                    {errors.start_time && (
                        <small className="p-error">{errors.start_time}</small>
                    )}
                </div>

                {/* Bitiş Saati */}
                <div className="field">
                    <label htmlFor="end_time">Bitiş Saati</label>
                    <InputText
                        id="end_time"
                        type="time"
                        value={data.end_time}
                        onChange={e => setData('end_time', e.target.value)}
                        className={errors.end_time ? 'p-invalid' : ''}
                    />
                    {errors.end_time && (
                        <small className="p-error">{errors.end_time}</small>
                    )}
                </div>

                {/* Aktif/Pasif */}
                <div className="field-checkbox">
                    <Checkbox
                        inputId="is_active"
                        checked={data.is_active}
                        onChange={e => setData('is_active', e.checked)}
                    />
                    <label htmlFor="is_active" className="ml-2">Aktif</label>
                </div>
            </form>
        </Dialog>
    );
} 