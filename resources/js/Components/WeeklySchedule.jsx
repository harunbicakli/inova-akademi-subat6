import { usePage, Link } from '@inertiajs/react';
import { useMemo } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Message } from 'primereact/message';

const WeeklySchedule = () => {
    const { workingDays, schedule } = usePage().props;
    const existsSchedule = useMemo(() => {
        return schedule !== null;
    }, [schedule]);
    const slotsByDay = useMemo(() => {
        if(!existsSchedule) return [];
        const grouped = {};
        workingDays.forEach(day => {
            grouped[day.id] = schedule.slots.filter(scheduleSlot => 
                day.lesson_slots.some(daySlot => daySlot.id === scheduleSlot.day_slot_id)
            ).sort((a, b) => a.day_slot.start_time.localeCompare(b.day_slot.start_time));
        });
        return grouped;
    }, [workingDays, schedule]);

    const formatTimeSlot = (slot) => {
        return `${slot.day_slot.start_time} - ${slot.day_slot.end_time}`;
    };

    return (
        <div>
            {existsSchedule ? (
            <TabView>
                {existsSchedule && workingDays.map(day => (
                    <TabPanel key={day.id} header={day.name}>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">
                                            Saat
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/2">
                                            Ders
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">
                                            Öğretmen
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                                    {slotsByDay[day.id].length > 0 ? (
                                        slotsByDay[day.id].map((slot, index) => (
                                            <tr 
                                                key={slot.id} 
                                                className={`
                                                    ${index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}
                                                    hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors
                                                `}
                                            >
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                    {formatTimeSlot(slot)}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                    {slot.lesson.name}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <Link 
                                                        href={route('admin.teachers.show', { teacher: slot.teacher.id })}
                                                        className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300"
                                                    >
                                                        {slot.teacher.name}
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="px-4 py-3 text-sm text-center text-gray-500 dark:text-gray-400">
                                                Bu güne ait ders programı bulunmamaktadır
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </TabPanel>
                ))}
            </TabView>
            ) : (
                <Message 
                    severity="warn"
                    className="w-full"
            
                    content="Bu sınıfın aktif ders programı bulunmamaktadır"
                />
            )}
        </div>
    );
};

export default WeeklySchedule; 