import { usePage } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Dialog } from 'primereact/dialog';
import { useState } from 'react';

export default function CalendarTab() {
    const { calendarEvents } = usePage().props;
    const [selectedEvent, setSelectedEvent] = useState(null);

    const handleEventClick = (info) => {
        setSelectedEvent({
            ...info.event.extendedProps,
            title: info.event.title,
            date: new Date(info.event.start).toLocaleDateString('tr-TR')
        });
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Kurumunuza ait özel günleri takvim üzerinde görüntüleyebilirsiniz. Kırmızı ile işaretli günler tatil günleridir.
                    Mavi ile işaretli günler ise diğer özel günlerdir.
                </p>

                <div className="fc-custom-theme">
                    <FullCalendar
                        plugins={[dayGridPlugin, interactionPlugin]}
                        initialView="dayGridMonth"
                        locale="tr"
                        events={calendarEvents}
                        eventClick={handleEventClick}
                        height="auto"
                        headerToolbar={{
                            left: 'prev,next today',
                            center: 'title',
                            right: ''
                        }}
                        buttonText={{
                            today: 'Bugün'
                        }}
                        dayHeaderFormat={{
                            weekday: 'long'
                        }}
                    />
                </div>
            </div>

            <Dialog
                visible={!!selectedEvent}
                onHide={() => setSelectedEvent(null)}
                header="Özel Gün Detayı"
                className="w-full md:w-2/3 lg:w-1/2"
            >
                {selectedEvent && (
                    <div className="flex flex-col gap-4 p-4">
                        <div>
                            <h3 className="text-lg font-semibold mb-1">{selectedEvent.title}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{selectedEvent.date}</p>
                        </div>

                        {selectedEvent.description && (
                            <div>
                                <h4 className="font-medium mb-1">Açıklama</h4>
                                <p className="text-gray-600 dark:text-gray-400">{selectedEvent.description}</p>
                            </div>
                        )}

                        <div className="flex gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                                selectedEvent.is_active
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                                {selectedEvent.is_active ? 'Aktif' : 'Pasif'}
                            </span>

                            <span className={`px-3 py-1 rounded-full text-sm ${
                                selectedEvent.is_holiday
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                            }`}>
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