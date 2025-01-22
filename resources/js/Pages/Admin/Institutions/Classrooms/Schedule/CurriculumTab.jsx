import { usePage } from "@inertiajs/react";
import { useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Dialog } from 'primereact/dialog';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';

export default function CurriculumTab() {
    const { curriculums } = usePage().props;
    const [selectedEvent, setSelectedEvent] = useState(null);

    // Benzersiz ders ID'lerini al
    const uniqueLessonIds = useMemo(() => {
        const ids = new Set();
        curriculums?.forEach(event => {
            if (event.extendedProps?.event_type === 'curriculum') {
                ids.add(event.extendedProps.topic.lesson.id);
            }
        });
        return Array.from(ids);
    }, [curriculums]);

    const handleEventClick = (info) => {
        setSelectedEvent({
            ...info.event.extendedProps,
            title: info.event.title,
            backgroundColor: info.event.backgroundColor,
            textColor: info.event.textColor
        });
    };

    const renderEventContent = (eventInfo) => {
        const eventType = eventInfo.event.extendedProps.event_type;

        if (eventType === 'curriculum') {
            const weekNumber = eventInfo.event.extendedProps.curriculum.week_number;
            return (
                <div className="flex items-center gap-1 py-0.5">
                    <i className="pi pi-book text-xs"></i>
                    <span>{eventInfo.event.title}</span>
                    <span className="text-xs font-medium opacity-75">
                        ({weekNumber}. Hafta)
                    </span>
                </div>
            );
        }

        // Özel gün gösterimi
        return (
            <div className="flex items-center gap-1 py-0.5">
                <i className={`pi ${eventInfo.event.extendedProps.is_holiday ? 'pi-calendar-times' : 'pi-calendar'} text-xs`}></i>
                <span>{eventInfo.event.title}</span>
            </div>
        );
    };

    const renderCurriculumModal = () => (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg" style={{
                    backgroundColor: selectedEvent.color.background,
                    color: selectedEvent.color.text
                }}>
                    <i className="pi pi-book text-xl"></i>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedEvent.lessonName}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedEvent.weekName}</p>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <h4 className="font-medium mb-2 text-gray-900 dark:text-white">İşlenecek Konular</h4>
                <div className="flex flex-col gap-2">
                    {selectedEvent.topics.map(topic => (
                        <div key={topic.id} className="flex items-center gap-2">
                            <Tag value={topic.code} severity="info" />
                            <Tag value={`${topic.grade}. Sınıf`} severity="warning" />
                            <span className="text-gray-700 dark:text-gray-300">{topic.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderSpecialDayModal = () => (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg" style={{
                    backgroundColor: selectedEvent.is_holiday ? '#ef4444' : '#3b82f6',
                    color: '#ffffff'
                }}>
                    <i className={`pi ${selectedEvent.is_holiday ? 'pi-calendar-times' : 'pi-calendar'} text-xl`}></i>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedEvent.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedEvent.is_holiday ? 'Tatil Günü' : 'Özel Gün'}
                    </p>
                </div>
            </div>

            {selectedEvent.description && (
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                    <h4 className="font-medium mb-2 text-gray-900 dark:text-white">Açıklama</h4>
                    <p className="text-gray-700 dark:text-gray-300">{selectedEvent.description}</p>
                </div>
            )}

            <div className="flex flex-wrap gap-2">
                <Tag 
                    value={selectedEvent.is_holiday ? 'Tatil Günü' : 'Özel Gün'} 
                    severity={selectedEvent.is_holiday ? 'danger' : 'info'} 
                />
                <Tag 
                    value={selectedEvent.source} 
                    severity="warning" 
                />
                <Tag 
                    value={selectedEvent.is_active ? 'Aktif' : 'Pasif'} 
                    severity={selectedEvent.is_active ? 'success' : 'danger'} 
                />
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <Card className="shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                        <i className="pi pi-book text-blue-600 dark:text-blue-400 text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                            Haftalık Müfredat Takvimi
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Haftalık müfredat planını ve özel günleri takvim üzerinde görüntüleyebilirsiniz. 
                            Her renk farklı bir dersi temsil eder.
                        </p>
                    </div>
                </div>

                {!curriculums?.length ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                        <div className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-600">
                            <i className="pi pi-calendar-times text-4xl text-yellow-500"></i>
                        </div>
                        <h3 className="mb-2 text-xl font-medium text-gray-900 dark:text-white">
                            Müfredat Kaydı Bulunamadı
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Bu programa ait müfredat kaydı bulunmamaktadır.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Renk Açıklamaları */}
                        <div className="flex flex-wrap gap-3 mb-4">
                            {uniqueLessonIds.map(lessonId => {
                                const event = curriculums?.find(event => 
                                    event.extendedProps?.event_type === 'curriculum' &&
                                    event.extendedProps.topic.lesson.id === lessonId
                                );
                                
                                if (!event) return null;

                                return (
                                    <div key={lessonId} className="flex items-center gap-2">
                                        <span 
                                            className="w-3 h-3 rounded-full" 
                                            style={{ backgroundColor: event.backgroundColor }}
                                        />
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                            {event.extendedProps.topic.lesson.name}
                                        </span>
                                    </div>
                                );
                            })}
                            {/* Özel Günler Açıklaması */}
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">Tatil Günleri</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-blue-500" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">Özel Günler</span>
                            </div>
                        </div>

                        <div className="fc-custom-theme">
                            <FullCalendar
                                plugins={[dayGridPlugin, interactionPlugin]}
                                initialView="dayGridMonth"
                                locale="tr"
                                events={curriculums}
                                eventClick={handleEventClick}
                                eventContent={renderEventContent}
                                height="auto"
                                headerToolbar={{
                                    left: 'prev,next',
                                    center: 'title',
                                    right: ''
                                }}
                                buttonText={{
                                    today: 'Bugün'
                                }}
                                dayHeaderFormat={{
                                    weekday: 'long'
                                }}
                                firstDay={1}
                                views={{
                                    dayGridMonth: {
                                        titleFormat: { year: 'numeric', month: 'long' }
                                    }
                                }}
                            />
                        </div>
                    </>
                )}
            </Card>

            <Dialog
                visible={!!selectedEvent}
                onHide={() => setSelectedEvent(null)}
                header={
                    <div className="flex items-center gap-2">
                        <i className={`pi ${selectedEvent?.event_type === 'curriculum' ? 'pi-book' : 'pi-calendar'}`}></i>
                        <span>
                            {selectedEvent?.event_type === 'curriculum' ? 'Müfredat Detayı' : 'Özel Gün Detayı'}
                        </span>
                    </div>
                }
                className="w-full md:w-2/3 lg:w-1/2"
            >
                {selectedEvent && (
                    selectedEvent.event_type === 'curriculum' 
                        ? renderCurriculumModal() 
                        : renderSpecialDayModal()
                )}
            </Dialog>
        </div>
    );
}