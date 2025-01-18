import { usePage } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';

export default function WorkingHoursTab() {
    const { workingHours } = usePage().props;
    const { workingDays, dayNames, slotTypes, institutionId } = workingHours;

    // Süre hesaplama
    const calculateDuration = (start_time, end_time) => {
        const start = new Date(`2000-01-01T${start_time}`);
        const end = new Date(`2000-01-01T${end_time}`);
        return Math.round((end - start) / (1000 * 60)); // dakika cinsinden
    };

    return (
        <div className="flex flex-col gap-4">
            <Message
                severity="info"
                icon="pi pi-info-circle"
                content="Çalışma saatleri ders ve teneffüs zamanlarının tanımlanması için kullanılır. Ders Programı değildir."
            />
            {!workingDays.length ? (
                <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-800 flex items-center gap-2 text-blue-700 dark:text-blue-200">
                    <i className="pi pi-info-circle text-lg"></i>
                    <span>Henüz çalışma günü tanımlanmamış.</span>
                </div>
            ) : (
                <div className="overflow-x-auto pb-2 custom-horizontal-scroll">
                    <div className="inline-flex gap-4 min-w-full px-[1px] pb-4" style={{ width: workingDays.length * 296 }}>
                        {workingDays.map(day => (
                            <Card 
                                key={day.id} 
                                title={dayNames[day.day_of_week]+` (${day.slots.length})`}
                                className={`shadow-md dark:bg-gray-800 ${!day.is_active ? 'opacity-60' : ''} w-[280px]`}
                            >
                                <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                    {day.start_time} - {day.end_time}
                                </div>
                                {day.slots.length > 0 ? (
                                    <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto custom-vertical-scroll pr-2">
                                        {day.slots.map(slot => (
                                            <div 
                                                key={slot.id} 
                                                className={`p-2.5 rounded-lg ${
                                                    slot.type === 'lesson' 
                                                        ? 'bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700'
                                                        : 'bg-yellow-50 border border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700'
                                                }`}
                                            >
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
            )}
            <style jsx>{`
                .custom-horizontal-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-horizontal-scroll::-webkit-scrollbar {
                    height: 8px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 4px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 4px;
                    border: 2px solid #f1f5f9;
                }
                .dark .custom-horizontal-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                    border: 2px solid #1e293b;
                }

                .custom-vertical-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-vertical-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 3px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 3px;
                }
                .dark .custom-vertical-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                }
            `}</style>
            <div className="flex justify-end">
                <Button
                    label={workingDays.length ? "Görüntüle & Düzenle" : "Çalışma Saatleri Ekle"}
                    icon={workingDays.length ? "pi pi-arrow-right" : "pi pi-plus"}
                    size="small"
                    onClick={() => router.visit(route('admin.institutions.working-hours.index', institutionId))}
                />
            </div>
        </div>
    );
} 