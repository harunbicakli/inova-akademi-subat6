import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { TabView, TabPanel } from 'primereact/tabview';
import { Message } from 'primereact/message';
import LoadingSpinner  from '@/Components/LoadingSpinner';
import WorkingHoursTab from './Show/ShowPageTabs/WorkingHoursTab';
import TeacherTab from './Show/ShowPageTabs/TeacherTab';
import StudentTab from './Show/ShowPageTabs/StudentTab';
import AcademicPeriodTab from './Show/ShowPageTabs/AcademicPeriodTab';
import CalendarTab from './ShowPageTabs/CalendarTab';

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
                    <Card className="shadow-sm">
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
                    </Card>

                    <Card className="shadow-sm p-0">
                        <TabView className="dark:bg-gray-800" activeIndex={0}>


                            <TabPanel header="Öğrenciler" leftIcon="pi pi-users">
                                <WhenVisible data="students" fallback={<LoadingSpinner />}>
                                    <StudentTab />
                                </WhenVisible>
                            </TabPanel>
                            <TabPanel header="Öğretmenler" leftIcon="pi pi-users">
                                <WhenVisible data="teachers" fallback={<LoadingSpinner />}>
                                    <TeacherTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Çalışma Saatleri" leftIcon="pi pi-clock">
                                <WhenVisible data="workingHours" fallback={<LoadingSpinner />}>
                                    <WorkingHoursTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel header="Akademik Dönemler" leftIcon="pi pi-calendar-plus">
                                <WhenVisible data="academicPeriods" fallback={<LoadingSpinner />}>
                                    <AcademicPeriodTab />
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel 
                                header="Takvim" 
                                leftIcon="pi pi-calendar-plus mr-2"
                            >
                                <WhenVisible
                                    data="calendarEvents"
                                    fallback={<LoadingSpinner />}
                                >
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
                            <Button 
                                label="Ders Programı" 
                                icon="pi pi-calendar" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Sınav Sonuçları" 
                                icon="pi pi-chart-bar" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Raporlar" 
                                icon="pi pi-file-pdf" 
                                className="p-button-outlined"
                                size="small"
                            />
                        </div>
                    </Card>

                    <Card title="Notlar" className="shadow-sm mt-4">
                        <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                            <i className="pi pi-info-circle text-4xl mb-2"></i>
                            <p>Henüz not eklenmemiş.</p>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 