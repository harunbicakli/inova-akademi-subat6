import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';

export default function Show({ teacher }) {
    const [filters, setFilters] = useState({ global: '',matchMode: 'contains' });

    const institutionStatusBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    Kurum: {rowData.is_active ? 'Aktif' : 'Pasif'}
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
                <Link href={route('admin.institutions.show', rowData.id)}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded
                        size="small"
                        tooltip="Kurum Detay"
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
        <MainLayout>
            <Head title={`${teacher.name} - Öğretmen Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {teacher.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Öğretmen detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.teachers.edit', teacher.id)}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.teachers.index')}>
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
                            <i className="pi pi-id-card text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{teacher.capacity}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Öğrenci Kapasitesi</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-book text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{teacher.lessons?.length || 0}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ders Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-star text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {teacher.is_mentor ? 'Evet' : 'Hayır'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Mentör Durumu</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{teacher.created_at}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt Tarihi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Kişisel Bilgiler */}
                <div className="lg:col-span-2">
                    <Card title="Kişisel Bilgiler" className="shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ad Soyad</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{teacher.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">E-posta</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{teacher.email}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Telefon</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{teacher.phone}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                <div className="mt-1">
                                    <Tag 
                                        value={teacher.is_active ? 'Aktif' : 'Pasif'} 
                                        severity={teacher.is_active ? 'success' : 'danger'}
                                    />
                                </div>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Adres</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{teacher.address}</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Dersler" className="shadow-sm mt-6">
                        <DataTable value={teacher.lessons} stripedRows>
                            <Column field="name" header="Ders Adı"></Column>
                            <Column field="code" header="Ders Kodu"></Column>
                            <Column 
                                field="grade" 
                                header="Sınıf" 
                                body={(rowData) => rowData.grade.join(', ') + '. Sınıf'}
                            ></Column>
                        </DataTable>
                    </Card>

                    <Card title="Çalıştığı Kurumlar" className="shadow-sm mt-6">
                        <DataTable
                            value={teacher.institutions}
                            paginator
                            rows={5}
                            rowsPerPageOptions={[5, 10, 25]}
                            emptyMessage="Kayıt bulunamadı."
                            className="rounded-lg overflow-hidden"
                            currentPageReportTemplate="{first} - {last} / {totalRecords}"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        >
                            <Column 
                                field="name" 
                                header="Kurum Adı" 
                                className="dark:text-gray-200"
                            />
                            <Column 
                                field="email" 
                                header="E-posta" 
                                className="dark:text-gray-200"
                            />
                            <Column 
                                field="phone" 
                                header="Telefon" 
                                className="dark:text-gray-200"
                            />
                            <Column
                                field="status"
                                header="Durum"
                                body={institutionStatusBodyTemplate}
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
                    </Card>

                    {/* Mentör Öğrencileri */}
                    {teacher.is_mentor && (
                        <Card title="Mentör Öğrencileri" className="shadow-sm mt-6">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex-1">
                                    <IconField className="w-full md:w-96">
                                        <InputText
                                            value={filters.global}
                                            onChange={(e) => setFilters({ ...filters, global: e.target.value })}
                                            placeholder="Ara..."
                                            className="w-full"
                                        />
                                        <InputIcon className="pi pi-search" />
                                    </IconField>
                                </div>
                                <Link href={route('admin.teachers.students.index', teacher.id)}>
                                    <Button
                                        label="Öğrenci Bağlantıları"
                                        icon="pi pi-users"
                                        size="small"
                                        severity="info"
                                        tooltip="Öğrenci Bağlantılarını Yönet"
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                </Link>
                            </div>

                            <DataTable
                                value={teacher.mentor_students}
                                filters={filters}
                                globalFilterFields={['name', 'email', 'phone', 'institution.name']}
                                emptyMessage="Öğrenci bulunamadı."
                                className="rounded-lg overflow-hidden"
                                paginator
                                rows={10}
                                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                                currentPageReportTemplate="Sayfa {currentPage} / {totalPages} ({totalRecords} kayıt)"
                                rowsPerPageOptions={[10, 20, 50, 100]}
                            

                            >
                                <Column
                                    field="name"
                                    header="Ad Soyad"
                                    sortable
                                    body={(rowData) => (
                                        <div className="flex items-center gap-2">
                                            <i className="pi pi-user text-gray-600 dark:text-gray-400"></i>
                                            <span>{rowData.name}</span>
                                        </div>
                                    )}
                                />
                                <Column
                                    field="email"
                                    header="E-posta"
                                    sortable
                                />
                                <Column
                                    field="phone"
                                    header="Telefon"
                                    sortable
                                />
                                <Column
                                    field="institution.name"
                                    header="Kurum"
                                    sortable
                                />
                                <Column
                                    field="pivot.created_at"
                                    header="Bağlantı Tarihi"
                                    sortable
                                    body={(rowData) => new Date(rowData.pivot.created_at).toLocaleDateString('tr-TR')}
                                />
                                <Column
                                    header="İşlemler"
                                    body={(rowData) => (
                                        <div className="flex gap-2">
                                            <Link href={route('admin.students.show', rowData.id)}>
                                                <Button
                                                    icon="pi pi-eye"
                                                    rounded
                                                    size="small"
                                                    severity="info"
                                                    tooltip="Görüntüle"
                                                    tooltipOptions={{ position: 'left' }}
                                                />
                                            </Link>
                                        </div>
                                    )}
                                />
                            </DataTable>
                        </Card>
                    )}
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            <Link href={route('admin.teachers.institutions.index', teacher.id)}>
                                <Button 
                                    label="Kurum Bağlantıları" 
                                    icon="pi pi-building" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity='warning'
                                />
                            </Link>
                            <Link href={route('admin.teachers.students.index', teacher.id)}>
                                <Button 
                                    label="Mentör Öğrencileri" 
                                    icon="pi pi-users" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity='info'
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

                    <Card title="Notlar" className="shadow-sm mt-6">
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