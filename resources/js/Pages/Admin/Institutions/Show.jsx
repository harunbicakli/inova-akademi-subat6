import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

export default function Show({ institution }) {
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
                <Link href={route('admin.teachers.show', rowData.teacher.id)}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Kurum Bilgileri */}
                <div className="lg:col-span-2">
                    <Card title="Kurum Bilgileri" className="shadow-sm">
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

                    <Card title="Çalışan Öğretmenler" className="shadow-sm mt-6">
                        <DataTable
                            value={institution.teachers}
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
                            <Button 
                                label="Öğrenci Listesi" 
                                icon="pi pi-users" 
                                className="p-button-outlined"
                                size="small"
                            />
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