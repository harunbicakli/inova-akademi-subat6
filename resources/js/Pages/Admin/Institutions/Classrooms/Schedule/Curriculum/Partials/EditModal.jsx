import { Dialog } from 'primereact/dialog';
import { useForm, usePage } from '@inertiajs/react';
import LessonSelect from '@/Components/LessonSelect';
import { Button } from 'primereact/button';
import { classNames } from 'primereact/utils';
import { MultiSelect } from 'primereact/multiselect';
import toast from 'react-hot-toast';

export default function EditModal({ visible, onHide, curriculum }) {
    const { institution, classroom, schedule, topics } = usePage().props;

    const { data, setData, put, processing, errors } = useForm({
        lesson_id: curriculum.lesson_id,
        topic_ids: curriculum.topics.map(topic => topic.id)
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.institutions.classrooms.schedules.curriculum.update', [
            institution.id,
            classroom.id,
            schedule.id,
            curriculum.id
        ]), {
            preserveScroll: true,
            onSuccess: () => {
                onHide();
                toast.success('Müfredat başarıyla güncellendi');
            }
        });
    };

    const footer = (
        <div className="flex gap-2 justify-end">
            <Button
                label="İptal"
                icon="pi pi-times"
                onClick={onHide}
                severity="secondary"
                size="small"
            />
            <Button
                label="Güncelle"
                icon="pi pi-check"
                onClick={handleSubmit}
                loading={processing}
                size="small"
            />
        </div>
    );

    return (
        <Dialog
            header={`${curriculum.week_number}. Hafta Düzenle`}
            visible={visible}
            onHide={onHide}
            footer={footer}
            className="w-full max-w-2xl"
            modal
            dismissableMask
        >
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label htmlFor="lesson_id" className="font-medium text-gray-700 dark:text-gray-200">
                        Ders
                    </label>
                    <LessonSelect
                        value={data.lesson_id}
                        onChange={(e) => {
                            setData('lesson_id', e.value);
                            setData('topic_ids', []);
                        }}
                        error={errors.lesson_id}
                    />
                </div>

                {data.lesson_id && (
                    <div className="flex flex-col gap-2">
                        <label htmlFor="topic_ids" className="font-medium text-gray-700 dark:text-gray-200">
                            Konular
                        </label>
                        <MultiSelect
                            id="topic_ids"
                            value={data.topic_ids}
                            options={topics.filter(topic => topic.lesson_id === data.lesson_id)}
                            onChange={(e) => setData('topic_ids', e.value)}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Konuları Seçiniz"
                            className={classNames({ 'p-invalid': errors.topic_ids })}
                            display="chip"
                        />
                        {errors.topic_ids && (
                            <small className="text-red-500">{errors.topic_ids}</small>
                        )}
                    </div>
                )}
            </div>
        </Dialog>
    );
} 