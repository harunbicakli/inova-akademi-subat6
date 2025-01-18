import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import { confirmDialog } from 'primereact/confirmdialog';
import AcademicPeriodForm from './Partials/AcademicPeriodForm';

export default function Index({ institution, academicPeriods }) {
    const [showAcademicPeriodForm, setShowAcademicPeriodForm] = useState(false);
    const [selectedAcademicPeriod, setSelectedAcademicPeriod] = useState(null);

    const dateTemplate = (rowData, field) => {
        return new Date(rowData[field]).toLocaleDateString('tr-TR');
    };

    const statusBodyTemplate = (rowData) => {
        return (
            <span className={`px-3 py-1 rounded-full text-sm ${
                rowData.is_active
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}>
                {rowData.is_active ? 'Aktif' : 'Pasif'}
            </span>
        );
    };

    const handleDelete = (academicPeriod) => {
        confirmDialog({
            message: 'Bu akademik dönemi silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.institutions.academic-periods.destroy', [institution.id, academicPeriod.id]));
            }
        });
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-pencil"
                    rounded
                    size="small"
                    severity="warning"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => {
                        setSelectedAcademicPeriod(rowData);
                        setShowAcademicPeriodForm(true);
                    }}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    size="small"
                    severity="danger"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(rowData)}
                />
            </div>
        );
    };

    return (
        <MainLayout>
            <Head title={`${institution.name} - Akademik Dönem Yönetimi`} />

            <div className="container mx-auto py-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-6">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            {institution.name} - Akademik Dönem Yönetimi
                        </h1>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Kurum akademik dönemlerini yönetin
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            label="Yeni Akademik Dönem" 
                            icon="pi pi-plus" 
                            size="small"
                            onClick={() => {
                                setSelectedAcademicPeriod(null);
                                setShowAcademicPeriodForm(true);
                            }}
                        />
                        <Link href={route('admin.institutions.show', institution.id)}>
                            <Button
                                label="Geri Dön"
                                icon="pi pi-arrow-left"
                                size="small"
                                severity="secondary"
                            />
                        </Link>
                    </div>
                </div>

                <Message
                    severity="info"
                    icon="pi pi-info-circle"
                    className='mb-4 w-full'
                    content="Akademik dönemler, ders programı ve müfredat planlaması için temel oluşturur."
                />

                <DataTable
                    value={academicPeriods}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25]}
                    emptyMessage="Kayıt bulunamadı."
                    className="rounded-lg overflow-hidden"
                    currentPageReportTemplate="{first} - {last} / {totalRecords}"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                >
                    <Column 
                        field="start_date" 
                        header="Başlangıç Tarihi" 
                        body={(rowData) => dateTemplate(rowData, 'start_date')}
                        className="dark:text-gray-200"
                    />
                    <Column 
                        field="end_date" 
                        header="Bitiş Tarihi" 
                        body={(rowData) => dateTemplate(rowData, 'end_date')}
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="is_active"
                        header="Durum"
                        body={statusBodyTemplate}
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="created_at"
                        header="Oluşturulma Tarihi"
                        body={(rowData) => dateTemplate(rowData, 'created_at')}
                        className="dark:text-gray-200"
                    />
                    <Column
                        body={actionBodyTemplate}
                        style={{ width: '100px' }}
                        className="dark:text-gray-200"
                    />
                </DataTable>
            </div>

            {/* Akademik Dönem Formu */}
            <AcademicPeriodForm
                show={showAcademicPeriodForm}
                onHide={() => {
                    setShowAcademicPeriodForm(false);
                    setSelectedAcademicPeriod(null);
                }}
                academicPeriod={selectedAcademicPeriod}
                institution={institution}
            />
        </MainLayout>
    );
} 