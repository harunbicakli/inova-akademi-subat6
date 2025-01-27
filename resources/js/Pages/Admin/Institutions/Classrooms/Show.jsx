import React, { useState } from 'react';
import { Head, Link, usePage,WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { TabView, TabPanel } from 'primereact/tabview';
import WeeklySchedule from '@/Components/WeeklySchedule';
import LoadingSpinner from '@/Components/LoadingSpinner';
import CurriculumTab from './Schedule/CurriculumTab';
import AnnouncementsTab from './ShowTabs/AnnouncementsTab';
import HomeworksTab from './ShowTabs/HomeworksTab';

export default function Show({ institution, classroom }) {
    const [filters, setFilters] = useState({ global: { value: '', matchMode: 'contains' } });

    const renderHeader = () => {
        return (
            <div className="flex justify-between items-center mb-4">
                <div className="flex-1">
                    <IconField className="w-full md:w-96">
                        <InputIcon className="pi pi-search" />
                        <InputText
                            value={filters.global.value}
                            onChange={(e) => setFilters({ global: { value: e.target.value, matchMode: filters.global.matchMode } })}
                            placeholder="Öğrenci ara..."
                            className="w-full"
                        />
                    </IconField>
                </div>
            </div>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Link href={route('admin.students.show', rowData.id)}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded 
                        size="small"
                        tooltip="Öğrenci Detay"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
            </div>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.created_at).toLocaleDateString('tr-TR');
    };

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Sınıf Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınıf detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.classrooms.edit', [institution.id, classroom.id])}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.institutions.classrooms.index', institution.id)}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-users text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{classroom.capacity}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kapasite</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-user text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{usePage().props.student_count}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Öğrenci Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-percentage text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {Math.round((usePage().props.student_count ? usePage().props.student_count / classroom.capacity : 0) * 100)}%
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Doluluk Oranı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{classroom.created_at}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt Tarihi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Sınıf Bilgileri */}
                <div className="lg:col-span-2">
                    <Card className="shadow-sm">
                        <TabView>
                            <TabPanel 
                                header={
                                    <div className="inline-flex items-center gap-2">
                                        <i className="pi pi-info-circle"></i>
                                        <span>Sınıf Bilgileri</span>
                                    </div>
                                }
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınıf Adı</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{classroom.name}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınıf Kodu</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{classroom.code || '-'}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Kapasite</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{classroom.capacity}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Öğretmen</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {classroom.teacher ? (
                                                <Link 
                                                    href={route('admin.teachers.show', classroom.teacher.id)}
                                                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                                >
                                                    <i className="pi pi-user"></i>
                                                    {classroom.teacher.name}
                                                </Link>
                                            ) : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</h3>
                                        <p className="mt-1">
                                            <Tag
                                                value={classroom.is_active ? 'Aktif' : 'Pasif'}
                                                severity={classroom.is_active ? 'success' : 'danger'}
                                            />
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Açıklama</h3>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {classroom.description || '-'}
                                        </p>
                                    </div>
                                </div>
                            </TabPanel>

                            <TabPanel 
                                header={
                                    <div className="inline-flex items-center gap-2">
                                        <i className="pi pi-users"></i>
                                        <span>Öğrenciler</span>
                                    </div>
                                }
                            >
                                <WhenVisible
                                    data="students"
                                    fallback={<LoadingSpinner />}
                                >
                                    <DataTable
                                        value={usePage().props.students}
                                        paginator
                                        rows={10}
                                        rowsPerPageOptions={[10, 25, 50]}
                                        filters={filters}
                                        header={renderHeader}
                                        emptyMessage="Kayıt bulunamadı."
                                        className="rounded-lg overflow-hidden"
                                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                                    >
                                        <Column 
                                            field="name" 
                                            header="Ad Soyad" 
                                            className="dark:text-gray-200"
                                        />
                                        <Column 
                                            field="email" 
                                            header="E-posta" 
                                            className="dark:text-gray-200"
                                        />
                                        <Column
                                            field="grade"
                                            header="Sınıf"
                                            className="dark:text-gray-200"
                                        />
                                        <Column
                                            body={actionBodyTemplate}
                                            style={{ width: '100px' }}
                                            className="dark:text-gray-200"
                                        />
                                    </DataTable>
                                </WhenVisible>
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
                            <TabPanel header={
                                <div className="inline-flex items-center gap-2">
                                    <i className="pi pi-bell"></i>
                                    <span>Duyurular</span>
                                </div>
                            }>
                               <WhenVisible data={"announcements"} fallback={<LoadingSpinner />}>
                                    <AnnouncementsTab />
                               </WhenVisible>
                            </TabPanel>
                            <TabPanel header={
                                <div className="inline-flex items-center gap-2">
                                    <i className="pi pi-book"></i>
                                    <span>Ödevler</span>
                                </div>
                            }>
                                <WhenVisible data={"homeworks"} fallback={<LoadingSpinner />}>
                                    <HomeworksTab />
                                </WhenVisible>
                            </TabPanel>
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı İşlemler */}
                <div>
                    <Card title="Hızlı İşlemler" className="shadow-sm">
                        <div className="flex flex-col gap-2">
                            <Link href={route('admin.institutions.classrooms.students.index', [institution.id, classroom.id])}>
                                <Button
                                    label="Öğrenci Yönetimi"
                                    icon="pi pi-users"
                                    className="w-full"
                                    size="small"
                                    outlined
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.edit', [institution.id, classroom.id])}>
                                <Button
                                    label="Sınıfı Düzenle"
                                    icon="pi pi-pencil"
                                    severity="warning"
                                    className="w-full"
                                    size="small"
                                    outlined
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.schedules.index', [institution.id, classroom.id])}>
                                <Button
                                    label="Ders Programları"
                                    icon="pi pi-calendar"
                                    className="w-full"
                                    size="small"
                                    severity="info"
                                    outlined
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.announcements.index', [institution.id, classroom.id])}>
                                <Button
                                    label="Duyurular"
                                    icon="pi pi-bell"
                                    className="w-full"
                                    size="small"
                                    severity="success"
                                    outlined
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.homeworks.index', [institution.id, classroom.id])}>
                                <Button
                                    label="Ödevler"
                                    icon="pi pi-book"
                                    className="w-full"
                                    size="small"
                                    outlined
                                />
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 