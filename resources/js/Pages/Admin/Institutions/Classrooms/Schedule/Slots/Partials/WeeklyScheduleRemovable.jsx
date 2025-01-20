import { usePage, Link } from '@inertiajs/react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { useMemo } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import toast from 'react-hot-toast';
import { router } from '@inertiajs/react';

// Haftalık Program Bileşeni
const WeeklySchedule = () => {
    const { workingDays, schedule, institution, classroom } = usePage().props;

    const slotsByDay = useMemo(() => {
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

    const lessonTemplate = (slot) => {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-gray-600 dark:text-gray-400">
                    {slot.lesson.name}
                </span>
            </div>
        );
    };

    const teacherTemplate = (slot) => {
        return (
            <div className="flex flex-col gap-1">
                <Link 
                    href={route('admin.teachers.show', { teacher: slot.teacher.id })}
                    className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300"
                >
                    {slot.teacher.name}
                </Link>
            </div>
        );
    };

    const handleDelete = (slot) => {
        confirmDialog({
            message: 'Bu ders saatini silmek istediğinize emin misiniz?',
            header: 'Ders Saati Silme',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.slots.destroy', {
                    institution: institution.id,
                    classroom: classroom.id,
                    schedule: schedule.id,
                    slot: slot.id
                }));
            }
        });
    };

    const actionTemplate = (slot) => {
        return (
            <div className="flex justify-center gap-2">
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    size="small"
                    onClick={() => handleDelete(slot)}
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        );
    };

    return (
        <TabView>
            {workingDays.map(day => (
                <TabPanel key={day.id} header={day.name}>
                    <DataTable
                        value={slotsByDay[day.id]}
                        className="rounded-lg overflow-hidden"
                        showGridlines
                        size="small"
                        emptyMessage="-"
                    >
                        <Column
                            field="day_slot"
                            header="Saat"
                            body={formatTimeSlot}
                            className="text-center"
                        />
                        <Column
                            field="lesson"
                            header="Ders"
                            body={lessonTemplate}
                            className="text-center"
                        />
                        <Column
                            field="teacher"
                            header="Öğretmen"
                            body={teacherTemplate}
                            className="text-center"
                        />
                        <Column
                            body={actionTemplate}
                            className="text-center w-[100px]"
                        />
                    </DataTable>
                </TabPanel>
            ))}
        </TabView>
    );
};

export default WeeklySchedule;