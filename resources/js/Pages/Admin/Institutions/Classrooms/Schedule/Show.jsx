import React, { useState } from 'react';
import { Head, Link, usePage, WhenVisible,router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { TabView, TabPanel } from 'primereact/tabview';
import { confirmDialog } from 'primereact/confirmdialog';
import WeeklySchedule from '@/Components/WeeklySchedule';
import LoadingSpinner from '@/Components/LoadingSpinner';
import CurriculumTab from './CurriculumTab';
export default function Show({ institution, classroom, schedule }) {

    const handleDelete = (schedule) => {
        confirmDialog({
            message: 'Bu ders programını silmek istediğinize emin misiniz?',
            header: 'Ders Programı Silme',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.destroy', [schedule.institution_id, schedule.classroom_id, schedule.id]), {
                    preserveScroll: true,
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload();
                        }
                    },
                });
            },
        });
    };

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Ders Programı Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name} - Ders Programı Detay
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {schedule.academic_period.name} akademik dönemine ait {classroom.name} sınıfı için ders programı detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.classrooms.schedules.index', [institution.id, classroom.id])}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Program Bilgileri */}
                <div className="lg:col-span-2">
                    <Card className="shadow-sm">
                        <TabView>
                            <TabPanel 
                                header={
                                    <div className="inline-flex items-center gap-2">
                                        <i className="pi pi-info-circle"></i>
                                        <span>Program Bilgileri</span>
                                    </div>
                                }
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Akademik Dönem</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{schedule.academic_period?.name || '-'}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</h3>
                                        <p className="mt-1">
                                            <Tag
                                                value={schedule.is_active ? 'Aktif' : 'Pasif'}
                                                severity={schedule.is_active ? 'success' : 'danger'}
                                            />
                                        </p>
                                    </div>
                                    
                                </div>
                            </TabPanel>

                            <TabPanel 
                                header={
                                    <div className="inline-flex items-center gap-2">
                                        <i className="pi pi-calendar"></i>
                                        <span>Ders Programı</span>
                                    </div>
                                }
                            >
                                <WhenVisible data={["workingDays", "schedule"]} fallback={<LoadingSpinner />}>
                                    <WeeklySchedule />
                                </WhenVisible>
                            </TabPanel>
                            <TabPanel 
                                header={
                                    <div className="inline-flex items-center gap-2">
                                        <i className="pi pi-book"></i>
                                        <span>Müfredat</span>
                                    </div>
                                }
                            >
                                <WhenVisible data={"curriculums"} fallback={<LoadingSpinner />}>
                                    <CurriculumTab />
                                </WhenVisible>
                            </TabPanel>
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı İşlemler */}
                <div>
                    <Card title="Hızlı İşlemler" className="shadow-sm">
                        <div className="flex flex-col gap-2">
                            <Link href={route('admin.institutions.classrooms.schedules.slots.index', [institution.id, classroom.id, schedule.id])}>
                                <Button
                                    label="Programı Düzenle"
                                    icon="pi pi-pencil"
                                    severity="warning"
                                    className="w-full"
                                    size="small"
                                    outlined
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.schedules.curriculum.index', [institution.id, classroom.id, schedule.id])}>
                                <Button
                                    label="Müfredatı Düzenle"
                                    icon="pi pi-book"
                                    severity="help"
                                    className="w-full"
                                    size="small"
                                    outlined
                                />
                            </Link>
                            <Button
                                label="Programı Sil"
                                icon="pi pi-trash"
                                severity="danger"
                                className="w-full"
                                size="small"
                                outlined
                                onClick={() => handleDelete(schedule)}
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 