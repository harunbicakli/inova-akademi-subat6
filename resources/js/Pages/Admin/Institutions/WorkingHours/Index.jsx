import { useState, useRef } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { classNames } from 'primereact/utils';
import { confirmDialog } from 'primereact/confirmdialog';
import { Menu } from 'primereact/menu';
import { Tag } from 'primereact/tag';
import WorkingDayForm from './Partials/WorkingDayForm';
import SlotForm from './Partials/SlotForm';
import SlotEditForm from './Partials/SlotEditForm';
import toast from 'react-hot-toast';
import { Message } from 'primereact/message';
export default function Index({ institution, workingDays, dayNames, slotTypes }) {
    const [selectedDay, setSelectedDay] = useState(null);
    const [showDayForm, setShowDayForm] = useState(false);
    const [showSlotForm, setShowSlotForm] = useState(false);
    const [showSlotEditForm, setShowSlotEditForm] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const menuRefs = useRef({});

    // Gün silme işlemi
    const handleDeleteDay = (day) => {
        confirmDialog({
            message: 'Bu günü silmek istediğinize emin misiniz?',
            header: 'Gün Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            accept: () => {
                router.delete(route('admin.institutions.working-hours.days.destroy', {
                    institution: institution.id,
                    day: day.id
                }), {
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload();
                        }
                    },
                    onError: () => {
                        toast.error('Gün silinirken bir hata oluştu 😕');
                    }
                });
            }
        });
    };

    // Slot silme işlemi
    const handleDeleteSlot = (slot) => {
        confirmDialog({
            message: 'Bu slotu silmek istediğinize emin misiniz?',
            header: 'Slot Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            accept: () => {
                router.delete(route('admin.institutions.working-hours.slots.destroy', {
                    institution: institution.id,
                    slot: slot.id
                }), {
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload();
                        }
                    },
                    onError: () => {
                        toast.error('Slot silinirken bir hata oluştu 😕');
                    }
                });
            }
        });
    };

    // Süre hesaplama
    const calculateDuration = (start_time, end_time) => {
        const start = new Date(`2000-01-01T${start_time}`);
        const end = new Date(`2000-01-01T${end_time}`);
        return Math.round((end - start) / (1000 * 60)); // dakika cinsinden
    };

    // Gün kartı başlığı
    const dayHeader = (day) => {
        const menuItems = [
            {
                label: 'Slot Ekle',
                icon: 'pi pi-plus',
                command: () => {
                    setSelectedDay(day);
                    setShowSlotForm(true);
                }
            },
            {
                label: 'Slotları Düzenle',
                icon: 'pi pi-list',
                command: () => {
                    setSelectedSlot({ working_day: { ...day, day_name: dayNames[day.day_of_week] } });
                    setShowSlotEditForm(true);
                }
            },
            {
                label: 'Günü Düzenle',
                icon: 'pi pi-pencil',
                command: () => {
                    setSelectedDay({ ...day, day_name: dayNames[day.day_of_week] });
                    setShowDayForm(true);
                }
            },
            {
                separator: true
            },
            {
                label: 'Günü Sil',
                icon: 'pi pi-trash',
                className: 'text-red-600',
                command: () => handleDeleteDay(day)
            }
        ];

        if (!menuRefs.current[day.id]) {
            menuRefs.current[day.id] = {};
        }

        return (
            <div className="flex justify-between items-center">
                <span className="font-bold">{dayNames[day.day_of_week]}</span>
                <Menu 
                    model={menuItems} 
                    popup 
                    ref={(el) => menuRefs.current[day.id].menu = el}
                    id={`day-menu-${day.id}`}
                />
                <Button
                    icon="pi pi-ellipsis-v"
                    size="small"
                    severity="secondary"
                    className="p-button-text"
                    onClick={(e) => menuRefs.current[day.id].menu?.toggle(e)}
                    aria-controls={`day-menu-${day.id}`}
                    aria-haspopup
                />
            </div>
        );
    };

    return (
        <MainLayout>
            <Head title={`${institution.name} - Çalışma Saatleri`} />

            <div className="container mx-auto py-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-6">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            {institution.name} - Çalışma Saatleri
                        </h1>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Kurum çalışma saatleri yönetimi
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            label="Yeni Gün Ekle" 
                            icon="pi pi-plus" 
                            size="small"
                            onClick={() => {
                                setSelectedDay(null);
                                setShowDayForm(true);
                            }}
                        />
                        <Link href={route('admin.institutions.show', institution.id)}>
                            <Button
                                label="Geri Dön"
                                icon="pi pi-arrow-left"
                                size="small"
                                severity="secondary"
                            />
                        </Link>
                    </div>
                </div>
                <Message
                severity="info"
                icon="pi pi-info-circle"
                className='mb-4 w-full'
                content="Çalışma saatleri ders ve teneffüs zamanlarının tanımlanması için kullanılır. Ders Programı değildir."
            />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workingDays.map(day => (
                        <Card 
                            key={day.id} 
                            title={dayHeader(day)}
                            className={classNames(
                                'shadow-md dark:bg-gray-800',
                                { 'opacity-60': !day.is_active }
                            )}
                            pt={3}
                        >
                            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                {day.start_time} - {day.end_time}
                            </div>
                            {day.slots.length > 0 ? (
                                <div className="flex flex-col gap-2">
                                    {day.slots.map(slot => (
                                        <div 
                                            key={slot.id} 
                                            className={classNames(
                                                'p-2.5 rounded-lg flex justify-between items-start',
                                                {
                                                    'bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700': slot.type === 'lesson',
                                                    'bg-yellow-50 border border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700': slot.type === 'break'
                                                }
                                            )}
                                        >
                                            <div>
                                                <div className="font-medium dark:text-gray-100">
                                                    {slot.name || (slot.type === 'lesson' ? 'Ders' : 'Teneffüs')}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                                    {slot.start_time} - {slot.end_time}
                                                </div>
                                                <Tag 
                                                    value={`${calculateDuration(slot.start_time, slot.end_time)} dakika`}
                                                    severity={slot.type === 'lesson' ? 'success' : 'warning'}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <Button 
                                                icon="pi pi-trash" 
                                                className="p-button-text p-button-danger p-button-sm"
                                                onClick={() => handleDeleteSlot(slot)}
                                                tooltip="Sil"
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 dark:text-gray-400 py-3">
                                    Henüz slot eklenmemiş
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            </div>

            {/* Çalışma Günü Formu */}
            <WorkingDayForm
                show={showDayForm}
                onHide={() => setShowDayForm(false)}
                day={selectedDay}
                institution={{
                    ...institution,
                    working_days: workingDays
                }}
                dayNames={dayNames}
            />

            {/* Slot Formu */}
            <SlotForm
                show={showSlotForm}
                onHide={() => {
                    setShowSlotForm(false);
                    setSelectedDay(null);
                }}
                day={selectedDay}
                institution={institution}
                slotTypes={slotTypes}
            />

            {/* Slot Düzenleme Formu */}
            <SlotEditForm
                show={showSlotEditForm}
                onHide={() => {
                    setShowSlotEditForm(false);
                    setSelectedSlot(null);
                }}
                slot={selectedSlot}
                institution={institution}
                slotTypes={slotTypes}
                slots={selectedSlot?.working_day?.slots || []}
            />
        </MainLayout>
    );
} 