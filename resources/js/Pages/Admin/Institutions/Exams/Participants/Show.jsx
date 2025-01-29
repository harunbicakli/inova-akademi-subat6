import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Tag } from 'primereact/tag';

export default function Show() {
    const { institution, exam, participant } = usePage().props;

    return (
        <MainLayout>
            <Head title={`${participant.student.name} - Katılımcı Detay`} />
            
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {participant.student.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {exam.name} - Katılımcı detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    {!participant.result && (
                        <Link href={route('admin.institutions.exams.participants.edit', [institution.id, exam.id, participant.id])}>
                            <Button
                                label="Düzenle"
                                icon="pi pi-pencil"
                                size="small"
                                severity="warning"
                            />
                        </Link>
                    )}
                    <Link href={route('admin.institutions.exams.participants.index', [institution.id, exam.id])}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            {/* İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-check text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {participant.correct_answers}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Doğru</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 rounded-lg">
                            <i className="pi pi-times text-red-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {participant.wrong_answers}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Yanlış</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-100 rounded-lg">
                            <i className="pi pi-minus text-gray-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {participant.empty_answers}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Boş</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-chart-line text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {participant.net}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Net</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Sol Kolon - Katılımcı Bilgileri */}
                <div className="lg:col-span-2 space-y-4">
                    <Card 
                        className="shadow-sm"
                        title="Detaylar"
                    >
                        <TabView className="dark:bg-gray-800 m-0" 
                            contentClassName="p-0"
                            scrollable
                        >
                            <TabPanel header="Genel Bilgiler" leftIcon="pi pi-info-circle mr-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Öğrenci Adı</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{participant.student.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{exam.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav Tarihi</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">
                                            {exam.exam_date ? new Date(exam.exam_date).toLocaleDateString('tr-TR') : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sonuç Durumu</p>
                                        <div className="mt-1">
                                            <Tag 
                                                value={participant.result ? 'Sonuç Girildi' : 'Sonuç Girilmedi'} 
                                                severity={participant.result ? 'success' : 'warning'}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </TabPanel>

                            <TabPanel header="Ders Bazlı Sonuçlar" leftIcon="pi pi-book mr-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {participant.rankings?.lesson_nets?.map((lessonNet) => {
                                        const lesson = exam.exam_schema.details.find(
                                            detail => detail.lesson.id === lessonNet.lesson_id
                                        )?.lesson;
                                        
                                        return (
                                            <Card key={lessonNet.lesson_id} className="shadow-sm">
                                                <div className="flex flex-col gap-2">
                                                    <h3 className="text-base font-medium text-gray-900 dark:text-white border-b pb-2">
                                                        {lesson?.name}
                                                    </h3>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Doğru</p>
                                                            <p className="text-lg font-semibold text-green-600">
                                                                {lessonNet.correct_count}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Yanlış</p>
                                                            <p className="text-lg font-semibold text-red-600">
                                                                {lessonNet.wrong_count}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Boş</p>
                                                            <p className="text-lg font-semibold text-gray-600">
                                                                {lessonNet.empty_count}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Net</p>
                                                            <p className="text-lg font-semibold text-blue-600">
                                                                {lessonNet.net?.toFixed(2)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </TabPanel>

                            {participant.result && (
                                <TabPanel header="Sıralama Bilgileri" leftIcon="pi pi-chart-bar mr-2">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <Card className="shadow-sm">
                                            <div className="flex flex-col items-center">
                                                <h3 className="text-2xl font-bold text-blue-600">
                                                    {participant.general_rank || '-'}
                                                </h3>
                                                <p className="text-sm text-gray-600">Genel Sıralama</p>
                                            </div>
                                        </Card>
                                        <Card className="shadow-sm">
                                            <div className="flex flex-col items-center">
                                                <h3 className="text-2xl font-bold text-green-600">
                                                    {participant.school_rank || '-'}
                                                </h3>
                                                <p className="text-sm text-gray-600">Okul Sıralaması</p>
                                            </div>
                                        </Card>
                                        <Card className="shadow-sm">
                                            <div className="flex flex-col items-center">
                                                <h3 className="text-2xl font-bold text-purple-600">
                                                    {participant.class_rank || '-'}
                                                </h3>
                                                <p className="text-sm text-gray-600">Sınıf Sıralaması</p>
                                            </div>
                                        </Card>
                                    </div>
                                </TabPanel>
                            )}
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            {!participant.result && (
                                <Link href={route('admin.institutions.exams.participants.edit', [institution.id, exam.id, participant.id])}>
                                    <Button 
                                        label="Cevapları Düzenle" 
                                        icon="pi pi-pencil" 
                                        className="p-button-outlined w-full"
                                        size="small"
                                        severity="warning"
                                    />
                                </Link>
                            )}
                            <Button 
                                label="Karne Görüntüle" 
                                icon="pi pi-file-pdf" 
                                className="p-button-outlined w-full"
                                size="small"
                                severity="help"
                            />
                            <Button 
                                label="Detaylı Rapor" 
                                icon="pi pi-chart-line" 
                                className="p-button-outlined w-full"
                                size="small"
                                severity="info"
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 