import { useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { useForm } from '@inertiajs/react';
import toast from 'react-hot-toast';

export default function SlotForm({ show, onHide, day, institution, slotTypes }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        slots: [{
            start_time: '',
            end_time: '',
            type: 'lesson',
            name: ''
        }]
    });

    // Form resetleme ve varsayılan değerleri ayarlama
    useEffect(() => {
        if (show && day) {
            // Eğer gün için slot varsa, son slotun bitiş saatini al
            // Yoksa günün başlangıç saatini kullan
            const lastSlot = day.slots?.length > 0 ? day.slots[day.slots.length - 1] : null;
            const startTime = lastSlot ? lastSlot.end_time : day.start_time;

            setData({
                slots: [{
                    start_time: startTime,
                    end_time: '',
                    type: 'lesson',
                    name: ''
                }]
            });
        } else {
            reset();
        }
    }, [show, day]);

    // Slot tipi seçeneklerini hazırla
    const typeOptions = Object.entries(slotTypes).map(([value, label]) => ({
        value,
        label
    }));

    // Form gönderme
    const handleSubmit = (e) => {
        e.preventDefault();

        post(route('admin.institutions.working-hours.days.slots.store', {
            institution: institution.id,
            day: day.id
        }), {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    reset();
                    onHide();
                }
            },
            onError: () => {
                toast.error('Slot eklenirken bir hata oluştu 😕');
            }
        });
    };

    return (
        <Dialog
            visible={show}
            onHide={onHide}
            header={day?.day_name ? `${day.day_name} - Slot Ekle` : 'Slot Ekle'}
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
                        label="Ekle" 
                        icon="pi pi-check" 
                        onClick={handleSubmit}
                        loading={processing}
                        size="small"
                    />
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
                <div className="text-sm text-gray-600 mb-2">
                    <div>Gün çalışma saatleri: {day?.start_time} - {day?.end_time}</div>
                    <div className="text-xs mt-1 text-yellow-600">
                        Not: Slot saatleri gün çalışma saatleri içinde olmalıdır.
                    </div>
                </div>

                <div className="p-4 border rounded-lg relative">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Başlangıç Saati */}
                        <div className="field">
                            <label>Başlangıç</label>
                            <InputText
                                type="time"
                                value={data.slots[0].start_time}
                                onChange={e => {
                                    const newSlots = [...data.slots];
                                    newSlots[0].start_time = e.target.value;
                                    setData('slots', newSlots);
                                }}
                                className={errors.slots?.[0]?.start_time ? 'p-invalid' : ''}
                            />
                            {errors.slots?.[0]?.start_time && (
                                <small className="p-error">{errors.slots[0].start_time}</small>
                            )}
                        </div>

                        {/* Bitiş Saati */}
                        <div className="field">
                            <label>Bitiş</label>
                            <InputText
                                type="time"
                                value={data.slots[0].end_time}
                                onChange={e => {
                                    const newSlots = [...data.slots];
                                    newSlots[0].end_time = e.target.value;
                                    setData('slots', newSlots);
                                }}
                                className={errors.slots?.[0]?.end_time ? 'p-invalid' : ''}
                            />
                            {errors.slots?.[0]?.end_time && (
                                <small className="p-error">{errors.slots[0].end_time}</small>
                            )}
                        </div>

                        {/* Slot Tipi */}
                        <div className="field">
                            <label>Tip</label>
                            <Dropdown
                                value={data.slots[0].type}
                                options={typeOptions}
                                onChange={e => {
                                    const newSlots = [...data.slots];
                                    newSlots[0].type = e.value;
                                    setData('slots', newSlots);
                                }}
                                className={errors.slots?.[0]?.type ? 'p-invalid' : ''}
                            />
                            {errors.slots?.[0]?.type && (
                                <small className="p-error">{errors.slots[0].type}</small>
                            )}
                        </div>

                        {/* Slot Adı */}
                        <div className="field">
                            <label>Ad (Opsiyonel)</label>
                            <InputText
                                value={data.slots[0].name || ''}
                                onChange={e => {
                                    const newSlots = [...data.slots];
                                    newSlots[0].name = e.target.value;
                                    setData('slots', newSlots);
                                }}
                                className={errors.slots?.[0]?.name ? 'p-invalid' : ''}
                                placeholder="Örn: 1. Ders veya Öğle Arası"
                            />
                            {errors.slots?.[0]?.name && (
                                <small className="p-error">{errors.slots[0].name}</small>
                            )}
                        </div>
                    </div>
                </div>
            </form>
        </Dialog>
    );
} 