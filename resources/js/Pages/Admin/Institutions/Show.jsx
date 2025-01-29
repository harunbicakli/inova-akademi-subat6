import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { TabView, TabPanel } from 'primereact/tabview';
import LoadingSpinner  from '@/Components/LoadingSpinner';
import WorkingHoursTab from './ShowPageTabs/WorkingHoursTab';
import TeacherTab from './ShowPageTabs/TeacherTab';
import StudentTab from './ShowPageTabs/StudentTab';
import AcademicPeriodTab from './ShowPageTabs/AcademicPeriodTab';
import CalendarTab from './ShowPageTabs/CalendarTab';
import ClassroomTab from './ShowPageTabs/ClassroomTab';

export default function Show({ institution }) {
    return (
        <MainLayout>
            <Head title={`${institution.name} - Kurum Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {institution.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Kurum detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.edit', institution.id)}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.institutions.index')}>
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
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-users text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{institution.teachers?.length || 0}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Öğretmen Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-verified text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {institution.is_active ? 'Aktif' : 'Pasif'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kurum Durumu</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-building text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {institution.tax_office || '-'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Vergi Dairesi</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{institution.created_at}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt Tarihi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Sol Kolon - Kurum Bilgileri */}
                <div className="lg:col-span-2 space-y-4">
                    <Card 
                        className="shadow-sm"
                        title={"Detaylar"}
                    >
                        <TabView className="dark:bg-gray-800 m-0" 
                            contentClassName="p-0"
                            scrollable
                        >
                            <TabPanel header="Kurum Bilgileri" leftIcon="pi pi-info-circle mr-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kurum Adı</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">E-posta</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Telefon</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                        <div className="mt-1">
                                            <Tag 
                                                value={institution.is_active ? 'Aktif' : 'Pasif'} 
                                                severity={institution.is_active ? 'success' : 'danger'}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Vergi No</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.tax_number || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Vergi Dairesi</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.tax_office || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Website</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">
                                            {institution.website ? (
                                                <a href={institution.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                                                    {institution.website}
                                                </a>
                                            ) : '-'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Adres</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{institution.address}</p>
                                    </div>
                                </div>
                            </TabPanel>

                            <TabPanel header="Öğretmenler" leftIcon="pi pi-users mr-2">
                                <WhenVisible data="teachers" fallback={<LoadingSpinner />}>
                                    <TeacherTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Öğrenciler" leftIcon="pi pi-users mr-2">
                                <WhenVisible data="students" fallback={<LoadingSpinner />}>
                                    <StudentTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Sınıflar" leftIcon="pi pi-building mr-2">
                                <WhenVisible data="classrooms" fallback={<LoadingSpinner />}>
                                    <ClassroomTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Akademik Dönemler" leftIcon="pi pi-calendar-plus mr-2">
                                <WhenVisible data="academicPeriods" fallback={<LoadingSpinner />}>
                                    <AcademicPeriodTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Çalışma Saatleri" leftIcon="pi pi-clock mr-2">
                                <WhenVisible data="workingHours" fallback={<LoadingSpinner />}>
                                    <WorkingHoursTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Tatiller & Özel Günler" leftIcon="pi pi-calendar-plus mr-2">
                                <WhenVisible data="calendarEvents" fallback={<LoadingSpinner />}>
                                    <CalendarTab />
                                </WhenVisible>
                            </TabPanel>
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            <Link href={route('admin.institutions.licenses.index', institution.id)}>
                                <Button 
                                    label="Lisans İşlemleri" 
                                    icon="pi pi-verified" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="help"
                                />
                            </Link>
                            <Link href={route('admin.institutions.classrooms.index', institution.id)}>
                                <Button 
                                    label="Sınıflar" 
                                    icon="pi pi-building" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>
                            <Link href={route('admin.institutions.teachers.index', institution.id)}>
                                <Button 
                                    label="Öğretmen Bağlantıları" 
                                    icon="pi pi-users" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="warning"
                                />
                            </Link>
                            <Link href={route('admin.institutions.students.index', institution.id)}>
                                <Button 
                                    label="Öğrenci Listesi" 
                                    icon="pi pi-users" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>
                            <Link href={route('admin.institutions.academic-periods.index', institution.id)}>
                                <Button 
                                    label="Akademik Dönem Yönetimi" 
                                    icon="pi pi-calendar-plus" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="success"
                                />
                            </Link>
                            <Link href={route('admin.institutions.special-days.index', institution.id)}>
                                <Button 
                                    label="Özel Günler" 
                                    icon="pi pi-calendar" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>
                            <Link href={route('admin.institutions.optical-papers.index', institution.id)}>
                                <Button 
                                    label="Optik Formlar" 
                                    icon="pi pi-file-pdf" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>
                            <Link href={route('admin.institutions.exams.answer-keys.index', institution.id)}>
                                <Button 
                                    label="Cevap Anahtarları" 
                                    icon="pi pi-key" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="warning"
                                />
                            </Link>
                            <Link href={route('admin.institutions.exams.index', institution.id)}>
                                <Button 
                                    label="Sınavlar" 
                                    icon="pi pi-calendar-plus" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 