import { usePage } from '@inertiajs/react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { classNames } from 'primereact/utils';
import { useState, useMemo } from 'react';
import { useForm } from '@inertiajs/react';
import toast from 'react-hot-toast';
import LessonSelect from '@/Components/LessonSelect';

const SlotForm = () => {
    const { institution, classroom, schedule, workingDays, teachers,flash } = usePage().props;
    const [selectedWorkingDay, setSelectedWorkingDay] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);

    const { data, setData, post, processing, errors, reset ,wasSuccessful} = useForm({
        day_slot_id: '',
        lesson_id: '',
        teacher_id: '',
    });

    const formattedWorkingDays = useMemo(() => {
        return workingDays.map(day => ({
            ...day,
            daySlots: day.lesson_slots.map(slot => ({
                ...slot,
                label: `${slot.start_time} - ${slot.end_time}`,
                value: slot.id
            }))
        }));
    }, [workingDays]);

    const filteredTeachers = useMemo(() => {
        if (!selectedLesson) return [];
        return teachers.filter(teacher => 
            teacher.branch.includes(selectedLesson)
        );
    }, [selectedLesson, teachers]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.classrooms.schedules.slots.store', {
            institution: institution.id,
            classroom: classroom.id,
            schedule: schedule.id
        }),{
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    reset();
                    setSelectedWorkingDay(null);
                    setSelectedLesson(null);
                }
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                    {/* Gün Seçimi */}
                    <div className="space-y-2">
                        <label className="font-medium">Gün</label>
                        <Dropdown
                            value={selectedWorkingDay}
                            onChange={(e) => setSelectedWorkingDay(e.value)}
                            options={formattedWorkingDays}
                            optionLabel="name"
                            placeholder="Gün Seçin"
                            className={classNames('w-full')}
                        />
                    </div>

                    {/* Saat Seçimi */}
                    <div className="space-y-2">
                        <label className="font-medium">Saat</label>
                        <Dropdown
                            value={data.day_slot_id}
                            onChange={(e) => setData('day_slot_id', e.value)}
                            options={selectedWorkingDay?.daySlots || []}
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Saat Seçin"
                            className={classNames('w-full', { 'p-invalid': errors.day_slot_id })}
                            disabled={!selectedWorkingDay}
                        />
                        {errors.day_slot_id && (
                            <div className="text-red-500 text-sm">{errors.day_slot_id}</div>
                        )}
                    </div>

                    {/* Ders Seçimi */}
                    <div className="space-y-2">
                        <LessonSelect
                            value={selectedLesson}
                            onChange={(e) => {
                                setSelectedLesson(e.value);
                                setData('lesson_id', e.value || '');
                            }}
                            error={errors.lesson_id}
                            hideLabel={false}
                        />
                    </div>

                    {/* Öğretmen Seçimi */}
                    <div className="space-y-2">
                        <label className="font-medium">Öğretmen</label>
                        <Dropdown
                            value={data.teacher_id}
                            onChange={(e) => setData('teacher_id', e.value)}
                            options={filteredTeachers}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Öğretmen Seçin"
                            className={classNames('w-full', { 'p-invalid': errors.teacher_id })}
                            disabled={!selectedLesson}
                        />
                        {errors.teacher_id && (
                            <div className="text-red-500 text-sm">{errors.teacher_id}</div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button
                        label="Ekle"
                        icon="pi pi-plus"
                        type="submit"
                        loading={processing}
                        size="small"
                    />
                </div>
            </form>
    );
};

export default SlotForm;