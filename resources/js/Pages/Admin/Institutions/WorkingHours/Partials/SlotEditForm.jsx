import { useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { useForm, router } from '@inertiajs/react';
import toast from 'react-hot-toast';

export default function SlotEditForm({ show, onHide, slot, institution, slotTypes, slots }) {
    const { data, setData, put, processing, reset } = useForm({
        slots: []
    });

    // Form resetleme ve slot verilerini yükleme
    useEffect(() => {
        if (show && slots) {
            // Slotları sırala
            const sortedSlots = [...slots].sort((a, b) => 
                a.start_time.localeCompare(b.start_time)
            );
            
            setData({ slots: sortedSlots });
        } else {
            reset();
        }
    }, [show, slots]);

    // Slot tipi seçeneklerini hazırla
    const typeOptions = Object.entries(slotTypes).map(([value, label]) => ({
        value,
        label
    }));

    // Slotları validate et
    const validateSlots = () => {
        const errors = [];
        
        for (let i = 0; i < data.slots.length; i++) {
            const currentSlot = data.slots[i];
            const nextSlot = data.slots[i + 1];

            // Başlangıç ve bitiş saati kontrolü
            if (currentSlot.start_time >= currentSlot.end_time) {
                errors.push(`Slot #${i + 1}: Bitiş saati başlangıç saatinden sonra olmalı`);
                continue;
            }

            // Ardışık slot kontrolü
            if (nextSlot && currentSlot.end_time !== nextSlot.start_time) {
                errors.push(`Slot #${i + 1} ve #${i + 2} arasında boşluk veya çakışma var`);
            }

            // Gün sınırları kontrolü
            if (i === 0 && currentSlot.start_time < slot.working_day.start_time) {
                errors.push('İlk slot günün başlangıç saatinden önce başlayamaz');
            }
            if (i === data.slots.length - 1 && currentSlot.end_time > slot.working_day.end_time) {
                errors.push('Son slot günün bitiş saatinden sonra bitemez');
            }
        }

        return errors;
    };

    // Form gönderme
    const handleSubmit = (e) => {
        e.preventDefault();

        // Validasyon kontrolü
        const validationErrors = validateSlots();
        if (validationErrors.length > 0) {
            validationErrors.forEach(error => toast.error(error));
            return;
        }

        put(route('admin.institutions.working-hours.slots.update-all', {
            institution: institution.id,
            working_day: slot.working_day.id
        }), {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    router.reload();
                    onHide();
                }
            },
            onError: () => {
                toast.error('Slotlar güncellenirken bir hata oluştu 😕');
            }
        });
    };

    return (
        <Dialog
            visible={show}
            onHide={onHide}
            header={slot?.working_day?.day_name ? `${slot.working_day.day_name} Slotları` : 'Slotları Düzenle'}
            modal
            className="p-fluid"
            style={{ width: '800px' }}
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
                        label="Güncelle" 
                        icon="pi pi-check" 
                        onClick={handleSubmit}
                        loading={processing}
                        disabled={data.slots.length === 0}
                        size="small"
                    />
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
                <div className="text-sm text-gray-600 mb-2">
                    <div>Gün çalışma saatleri: {slot?.working_day?.start_time} - {slot?.working_day?.end_time}</div>
                    <div className="text-xs mt-1 text-yellow-600">
                        Not: Her slotun bitiş saati, bir sonraki slotun başlangıç saati olmalıdır.
                    </div>
                </div>

                {data.slots.length > 0 ? (
                    data.slots.map((slotItem, index) => (
                        <div key={slotItem.id} className="p-4 border rounded-lg relative">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Slot #{index + 1}</h3>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Başlangıç Saati */}
                                <div className="field">
                                    <label>Başlangıç</label>
                                    <InputText
                                        type="time"
                                        value={slotItem.start_time}
                                        onChange={e => {
                                            const newSlots = [...data.slots];
                                            newSlots[index].start_time = e.target.value;
                                            setData('slots', newSlots);
                                        }}
                                    />
                                </div>

                                {/* Bitiş Saati */}
                                <div className="field">
                                    <label>Bitiş</label>
                                    <InputText
                                        type="time"
                                        value={slotItem.end_time}
                                        onChange={e => {
                                            const newSlots = [...data.slots];
                                            newSlots[index].end_time = e.target.value;
                                            // Bir sonraki slotun başlangıç saatini güncelle
                                            if (index < data.slots.length - 1) {
                                                newSlots[index + 1].start_time = e.target.value;
                                            }
                                            setData('slots', newSlots);
                                        }}
                                    />
                                </div>

                                {/* Slot Tipi */}
                                <div className="field">
                                    <label>Tip</label>
                                    <Dropdown
                                        value={slotItem.type}
                                        options={typeOptions}
                                        onChange={e => {
                                            const newSlots = [...data.slots];
                                            newSlots[index].type = e.value;
                                            setData('slots', newSlots);
                                        }}
                                    />
                                </div>

                                {/* Slot Adı */}
                                <div className="field">
                                    <label>Ad (Opsiyonel)</label>
                                    <InputText
                                        value={slotItem.name || ''}
                                        onChange={e => {
                                            const newSlots = [...data.slots];
                                            newSlots[index].name = e.target.value;
                                            setData('slots', newSlots);
                                        }}
                                        placeholder="Örn: 1. Ders veya Öğle Arası"
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 bg-yellow-50 rounded-lg border border-yellow-200">
                        <i className="pi pi-exclamation-triangle text-yellow-500 text-4xl mb-4"></i>
                        <div className="text-yellow-800 font-medium">Bu gün için henüz slot eklenmemiş</div>
                        <div className="text-yellow-600 text-sm mt-2">
                            Önce "Slot Ekle" butonunu kullanarak slot eklemelisiniz.
                        </div>
                    </div>
                )}
            </form>
        </Dialog>
    );
} 