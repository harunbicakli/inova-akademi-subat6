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

// WorkingHoursTab komponenti
const WorkingHoursTab = () => {
    const { workingHours } = usePage().props;
    const { workingDays, dayNames, slotTypes, institutionId } = workingHours;

    // Süre hesaplama
    const calculateDuration = (start_time, end_time) => {
        const start = new Date(`2000-01-01T${start_time}`);
        const end = new Date(`2000-01-01T${end_time}`);
        return Math.round((end - start) / (1000 * 60)); // dakika cinsinden
    };

    if (!workingDays.length) {
        return (
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-800 flex items-center gap-2 text-blue-700 dark:text-blue-200">
                <i className="pi pi-info-circle text-lg"></i>
                <span>Henüz çalışma günü tanımlanmamış.</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <Message
                severity="info"
                icon="pi pi-info-circle"
                content="Çalışma saatleri ders ve teneffüs zamanlarının tanımlanması için kullanılır. Ders Programı değildir."
            />
            <div className="overflow-x-auto pb-2 custom-horizontal-scroll">
                <div className="inline-flex gap-4 min-w-full px-[1px] pb-4" style={{ width: workingDays.length * 296 }}>
                    {workingDays.map(day => (
                        <Card 
                            key={day.id} 
                            title={dayNames[day.day_of_week]+` (${day.slots.length})`}
                            className={`shadow-md dark:bg-gray-800 ${!day.is_active ? 'opacity-60' : ''} w-[280px]`}
                        >
                            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                {day.start_time} - {day.end_time}
                            </div>
                            {day.slots.length > 0 ? (
                                <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto custom-vertical-scroll pr-2">
                                    {day.slots.map(slot => (
                                        <div 
                                            key={slot.id} 
                                            className={`p-2.5 rounded-lg ${
                                                slot.type === 'lesson' 
                                                    ? 'bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700'
                                                    : 'bg-yellow-50 border border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700'
                                            }`}
                                        >
                                            <div className="font-medium dark:text-gray-100">
                                                {slot.name || (slot.type === 'lesson' ? 'Ders' : 'Teneffüs')}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                {slot.start_time} - {slot.end_time}
                                            </div>
                                            <Tag 
                                                value={`${calculateDuration(slot.start_time, slot.end_time)} dakika`}
                                                severity={slot.type === 'lesson' ? 'success' : 'warning'}
                                                className="mt-1"
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 dark:text-gray-400 py-3">
                                    Henüz slot eklenmemiş
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            </div>
            <style jsx>{`
                .custom-horizontal-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-horizontal-scroll::-webkit-scrollbar {
                    height: 8px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 4px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 4px;
                    border: 2px solid #f1f5f9;
                }
                .dark .custom-horizontal-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                    border: 2px solid #1e293b;
                }

                .custom-vertical-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-vertical-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 3px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 3px;
                }
                .dark .custom-vertical-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                }
            `}</style>
            <div className="flex justify-end">
                <Button
                    label="Görüntüle & Düzenle"
                    icon="pi pi-arrow-right"
                    size="small"
                    onClick={() => router.visit(route('admin.institutions.working-hours.index', institutionId))}
                />
            </div>
        </div>
    );
};

// StudentTable komponenti
const StudentTable = () => {
    const students = usePage().props.students;
    const studentColumns = [
        { field: 'name', header: 'Ad Soyad', className: 'dark:text-gray-200' },
        { field: 'email', header: 'E-posta', className: 'dark:text-gray-200' },
        { field: 'phone', header: 'Telefon', className: 'dark:text-gray-200' },
        { field: 'grade', header: 'Sınıf', className: 'dark:text-gray-200' },
        {
            field: 'is_active',
            header: 'Durum',
            className: 'dark:text-gray-200',
            body: (rowData) => (
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    {rowData.is_active ? 'Aktif' : 'Pasif'}
                </span>
            )
        },
        {
            field: 'actions',
            header: 'İşlemler',
            className: 'dark:text-gray-200',
            body: (rowData) => (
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
            )
        }
    ];

    return (
        <DataTable
            value={students}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25]}
            emptyMessage="Kayıt bulunamadı."
            className="rounded-lg overflow-hidden"
            currentPageReportTemplate="{first} - {last} / {totalRecords}"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        >
            {studentColumns.map((col, index) => (
                <Column key={index} {...col} />
            ))}
        </DataTable>
    );
};

// TeacherTable komponenti
const TeacherTable = () => {
    const teachers = usePage().props.teachers;
    
    const teacherStatusBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.teacher.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    Öğretmen: {rowData.teacher.is_active ? 'Aktif' : 'Pasif'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.pivot.is_active
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                }`}>
                    Bağlantı: {rowData.pivot.is_active ? 'Aktif' : 'Pasif'}
                </span>
            </div>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Link href={route('admin.teachers.show', rowData.id)}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded
                        size="small"
                        tooltip="Öğretmen Detay"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
            </div>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.pivot.created_at).toLocaleDateString('tr-TR');
    };

    return (
        <DataTable
            value={teachers}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25]}
            emptyMessage="Kayıt bulunamadı."
            className="rounded-lg overflow-hidden"
            currentPageReportTemplate="{first} - {last} / {totalRecords}"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        >
            <Column 
                field="teacher.name" 
                header="Ad Soyad" 
                className="dark:text-gray-200"
            />
            <Column 
                field="teacher.email" 
                header="E-posta" 
                className="dark:text-gray-200"
            />
            <Column 
                field="teacher.phone" 
                header="Telefon" 
                className="dark:text-gray-200"
            />
            <Column
                field="status"
                header="Durum"
                body={teacherStatusBodyTemplate}
                className="dark:text-gray-200"
            />
            <Column
                field="pivot.notes"
                header="Notlar"
                className="dark:text-gray-200"
            />
            <Column
                field="pivot.created_at"
                header="Kayıt Tarihi"
                body={dateBodyTemplate}
                className="dark:text-gray-200"
            />
            <Column
                body={actionBodyTemplate}
                style={{ width: '100px' }}
                className="dark:text-gray-200"
            />
        </DataTable>
    );
};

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
                            <TabPanel 
                                header={
                                    <div className="flex items-center gap-2">
                                        <i className="pi pi-users"></i>
                                        <span>Öğrenciler</span>
                                    </div>
                                }
                                headerClassName="dark:text-white dark:hover:bg-gray-700"
                                className="dark:bg-gray-800"
                            >
                                <WhenVisible
                                    data="students"
                                    fallback={
                                        <div className="flex justify-center items-center p-4">
                                            <i className="pi pi-spin pi-spinner text-2xl dark:text-white"></i>
                                        </div>
                                    }
                                >
                                    <div className="flex flex-col gap-4">
                                        <StudentTable />
                                        <div className="flex justify-end">
                                            <Button
                                                label="Tümünü Görüntüle"
                                                icon="pi pi-arrow-right"
                                                size="small"
                                                onClick={() => router.visit(route('admin.institutions.students.index', institution.id))}
                                            />
                                        </div>
                                    </div>
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel 
                                header={
                                    <div className="flex items-center gap-2">
                                        <i className="pi pi-users"></i>
                                        <span>Çalışan Öğretmenler</span>
                                    </div>
                                }
                                headerClassName="dark:text-white dark:hover:bg-gray-700"
                                className="dark:bg-gray-800"
                            >
                                <WhenVisible
                                    data="teachers"
                                    fallback={
                                        <div className="flex justify-center items-center p-4">
                                            <i className="pi pi-spin pi-spinner text-2xl dark:text-white"></i>
                                        </div>
                                    }
                                >
                                    <div className="flex flex-col gap-4">
                                        <TeacherTable />
                                        <div className="flex justify-end">
                                            <Link href={route('admin.institutions.teachers.index', institution.id)}>
                                                <Button
                                                    label="Tümünü Görüntüle"
                                                    icon="pi pi-arrow-right"
                                                    size="small"
                                                />
                                            </Link>
                                        </div>
                                    </div>
                                </WhenVisible>
                            </TabPanel>

                            <TabPanel 
                                header={
                                    <div className="flex items-center gap-2">
                                        <i className="pi pi-calendar"></i>
                                        <span>Çalışma Saatleri</span>
                                    </div>
                                }
                                headerClassName="dark:text-white dark:hover:bg-gray-700"
                                className="dark:bg-gray-800"
                            >
                                <WhenVisible
                                    data="workingHours"
                                    fallback={
                                        <div className="flex justify-center items-center p-4">
                                            <i className="pi pi-spin pi-spinner text-2xl dark:text-white"></i>
                                        </div>
                                    }
                                >
                                    <WorkingHoursTab />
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