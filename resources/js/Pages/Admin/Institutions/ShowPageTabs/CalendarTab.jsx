import { usePage } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Dialog } from 'primereact/dialog';
import { useState } from 'react';
import { Card } from 'primereact/card';

export default function CalendarTab() {
    const { calendarEvents } = usePage().props;
    const [selectedEvent, setSelectedEvent] = useState(null);

    const handleEventClick = (info) => {
        setSelectedEvent({
            ...info.event.extendedProps,
            title: info.event.title,
            date: new Date(info.event.start).toLocaleDateString('tr-TR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        });
    };

    const renderEventContent = (eventInfo) => {
        return (
            <div className="flex items-center gap-1 py-0.5">
                <i className={`pi ${eventInfo.event.extendedProps.is_holiday ? 'pi-moon' : 'pi-sun'} text-xs`}></i>
                <span>{eventInfo.event.title}</span>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <Card className="shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                        <i className="pi pi-calendar text-blue-600 dark:text-blue-400 text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                            Özel Günler Takvimi
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Kurumunuza ait özel günleri takvim üzerinde görüntüleyebilirsiniz. 
                            Kırmızı ile işaretli günler tatil günleridir, mavi ile işaretli günler ise diğer özel günlerdir.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-4">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500"></span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Tatil Günleri</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Özel Günler</span>
                    </div>
                </div>

                <div className="fc-custom-theme">
                    <FullCalendar
                        plugins={[dayGridPlugin, interactionPlugin]}
                        initialView="dayGridMonth"
                        locale="tr"
                        events={calendarEvents}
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
                        windowResize={(view) => {
                            if (window.innerWidth < 768) {
                                view.calendar.changeView('dayGridWeek');
                            } else {
                                view.calendar.changeView('dayGridMonth');
                            }
                        }}
                    />
                </div>
            </Card>

            <Dialog
                visible={!!selectedEvent}
                onHide={() => setSelectedEvent(null)}
                header="Özel Gün Detayı"
                className="w-full md:w-2/3 lg:w-1/2"
            >
                {selectedEvent && (
                    <div className="flex flex-col gap-4 p-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${
                                selectedEvent.is_holiday 
                                    ? 'bg-red-100 dark:bg-red-900/50' 
                                    : 'bg-blue-100 dark:bg-blue-900/50'
                            }`}>
                                <i className={`pi ${selectedEvent.is_holiday ? 'pi-moon' : 'pi-sun'} text-xl ${
                                    selectedEvent.is_holiday 
                                        ? 'text-red-600 dark:text-red-400' 
                                        : 'text-blue-600 dark:text-blue-400'
                                }`}></i>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedEvent.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedEvent.date}</p>
                            </div>
                        </div>

                        {selectedEvent.description && (
                            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                                <h4 className="font-medium mb-2 text-gray-900 dark:text-white">Açıklama</h4>
                                <p className="text-gray-600 dark:text-gray-400">{selectedEvent.description}</p>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                                selectedEvent.is_active
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                                <i className={`pi ${selectedEvent.is_active ? 'pi-check' : 'pi-times'} mr-1`}></i>
                                {selectedEvent.is_active ? 'Aktif' : 'Pasif'}
                            </span>

                            <span className={`px-3 py-1 rounded-full text-sm ${
                                selectedEvent.is_holiday
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                                <i className={`pi ${selectedEvent.is_holiday ? 'pi-moon' : 'pi-sun'} mr-1`}></i>
                                {selectedEvent.is_holiday ? 'Tatil' : 'Normal Gün'}
                            </span>

                            <span className="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 flex items-center gap-1">
                                <i className={`pi ${selectedEvent.source === 'google_calendar' ? 'pi-google' : 'pi-user'}`}></i>
                                {selectedEvent.source === 'google_calendar' ? 'Google' : 'Manuel'}
                            </span>
                        </div>
                    </div>
                )}
            </Dialog>
        </div>
    );
} 