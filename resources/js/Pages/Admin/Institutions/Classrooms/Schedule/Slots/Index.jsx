import { Head, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import SlotForm from './Partials/SlotForm';
import WeeklySchedule from './Partials/WeeklyScheduleRemovable';
import { router } from '@inertiajs/react';

export default function Index() {
    const { institution, classroom, schedule } = usePage().props;

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Ders Programı Düzenle`} />

            <div className="flex flex-col gap-6">
                {/* Header Section */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Ders Programı Düzenle
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                            {classroom.name} sınıfı için {schedule.academic_period.name} dönemine ait ders programını düzenleyin.
                        </p>
                    </div>
                    <Button
                        icon="pi pi-arrow-left"
                        label="Geri Dön"
                        size="small"
                        severity="secondary"
                        onClick={() => router.get(route('admin.institutions.classrooms.schedules.show', {
                            institution: institution.id,
                            classroom: classroom.id,
                            schedule: schedule.id
                        }))}
                    />
                </div>

                {/* Content Section */}
                <div className="grid grid-cols-1 gap-6">
                    <Card title="Ders Saati Ekle">
                        <SlotForm />
                    </Card>

                    <Card title="Ders Programı">
                        <WeeklySchedule />
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 