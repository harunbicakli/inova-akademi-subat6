import React, { useState } from 'react';
import { Head, useForm, router,Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Checkbox } from 'primereact/checkbox';
import { confirmDialog } from 'primereact/confirmdialog';
import { classNames } from 'primereact/utils';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { FilterMatchMode } from 'primereact/api';

const Index = ({ institution, licenses }) => {
    const [showDialog, setShowDialog] = useState(false);
    const [editingLicense, setEditingLicense] = useState(null);
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        notes: { value: null, matchMode: FilterMatchMode.CONTAINS },
        is_active: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');

    const { data, setData, post, put, processing, errors, reset } = useForm({
        start_date: '',
        end_date: '',
        is_active: true,
        notes: ''
    });

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const renderHeader = () => {
        const leftContents = (
            <IconField iconPosition="left" className="w-full md:w-96">
                <InputIcon className="pi pi-search" />
                <InputText
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Ara..."
                    className="w-full"
                />
            </IconField>
        );

        const rightContents = (
            <div className="flex gap-2">
                    <Button 
                        label="Yeni Lisans" 
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Lisans Ekle"
                        tooltipOptions={{ position: 'left' }}
                        onClick={() => setShowDialog(true)}
                    />
                    <Link href={route('admin.institutions.show', institution.id)}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            severity="secondary"
                            size="small"
                        />
                    </Link>
                </div>
        ); 

        return (
            <Toolbar 
                left={leftContents} 
                right={rightContents}
                className="mb-4 p-2"
            />
        );
    };

    const header = renderHeader();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingLicense) {
            put(route('admin.institutions.licenses.update', [institution.id, editingLicense.id]), {
                onSuccess: ({props}) => {
                    if(props.flash.error === null){
                        setShowDialog(false);
                        reset();
                        setEditingLicense(null);
                    }
                }
            });
        } else {
            post(route('admin.institutions.licenses.store', institution.id), {
                onSuccess: ({props}) => {
                    if(props.flash.error === null){
                        setShowDialog(false);
                        reset();
                    }
                }
            });
        }
    };

    const handleEdit = (license) => {
        setEditingLicense(license);
        setData({
            start_date: new Date(license.start_date),
            end_date: new Date(license.end_date),
            is_active: license.is_active,
            notes: license.notes
        });
        setShowDialog(true);
    };

    const handleDelete = (license) => {
        confirmDialog({
            message: 'Bu lisansı silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.licenses.destroy', [institution.id, license.id]));
            }
        });
    };

    const statusBodyTemplate = (rowData) => {
        const daysLeft = rowData.days_until_expiration;
        let statusClass = '';
        let statusText = '';

        if (!rowData.is_active) {
            statusClass = 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
            statusText = 'Pasif';
        } else if (daysLeft < 0) {
            statusClass = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            statusText = 'Süresi Dolmuş';
        } else if (daysLeft <= 30) {
            statusClass = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            statusText = `${daysLeft} Gün Kaldı`;
        } else {
            statusClass = 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            statusText = 'Aktif';
        }

        return (
            <span className={`px-3 py-1 rounded-full text-sm ${statusClass}`}>
                {statusText}
            </span>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button 
                    icon="pi pi-pencil" 
                    severity="warning"
                    rounded 
                    size="small"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleEdit(rowData)}
                />
                <Button 
                    icon="pi pi-trash" 
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(rowData)}
                />
            </div>
        );
    };

    const dateBodyTemplate = (rowData, field) => {
        return new Date(rowData[field]).toLocaleDateString('tr-TR');
    };

    const dialogFooter = (
        <div className="flex justify-end gap-2">
            <Button 
                label="İptal" 
                icon="pi pi-times" 
                severity="secondary"
                size="small"
                onClick={() => {
                    setShowDialog(false);
                    reset();
                    setEditingLicense(null);
                }}
            />
            <Button 
                label={editingLicense ? "Güncelle" : "Kaydet"} 
                icon="pi pi-check"
                size="small"
                loading={processing}
                onClick={handleSubmit}
            />
        </div>
    );

    return (
        <MainLayout>
            <Head title={`${institution.name} - Lisanslar`} />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {institution.name} - Lisanslar
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {institution.user.name} ({institution.user.email})
                    </p>
                </div>

                <div className="rounded-lg shadow">
                    {header}
                    <DataTable 
                        value={licenses}
                        dataKey="id"
                        paginator 
                        rows={10}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        className=" rounded-lg overflow-hidden"
                        emptyMessage="Kayıt bulunamadı."
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['notes']}
                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    >
                        <Column 
                            field="start_date" 
                            header="Başlangıç Tarihi"
                            body={(rowData) => dateBodyTemplate(rowData, 'start_date')}
                            sortable
                            className="dark:text-gray-200"
                        />
                        <Column 
                            field="end_date" 
                            header="Bitiş Tarihi"
                            body={(rowData) => dateBodyTemplate(rowData, 'end_date')}
                            sortable
                            className="dark:text-gray-200"
                        />
                        <Column 
                            field="is_active" 
                            header="Durum"
                            body={statusBodyTemplate}
                            sortable
                            className="dark:text-gray-200"
                        />
                        <Column 
                            field="notes" 
                            header="Notlar"
                            filter
                            filterPlaceholder="Notlarda Ara"
                            className="dark:text-gray-200"
                        />
                        <Column 
                            body={actionBodyTemplate} 
                            header="İşlemler"
                            style={{ width: '120px' }}
                            className="dark:text-gray-200"
                        />
                    </DataTable>
                </div>
            </div>

            <Dialog 
                visible={showDialog} 
                onHide={() => {
                    setShowDialog(false);
                    reset();
                    setEditingLicense(null);
                }}
                header={editingLicense ? "Lisans Düzenle" : "Yeni Lisans"}
                footer={dialogFooter}
                className="w-full max-w-lg"
            >
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Başlangıç Tarihi
                            </label>
                            <Calendar
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.value)}
                                dateFormat="dd/mm/yy"
                                showIcon
                                className={classNames('w-full', { 'p-invalid': errors.start_date })}
                            />
                            {errors.start_date && (
                                <div className="text-red-500 dark:text-red-400 text-sm">{errors.start_date}</div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Bitiş Tarihi
                            </label>
                            <Calendar
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.value)}
                                dateFormat="dd/mm/yy"
                                showIcon
                                className={classNames('w-full', { 'p-invalid': errors.end_date })}
                            />
                            {errors.end_date && (
                                <div className="text-red-500 dark:text-red-400 text-sm">{errors.end_date}</div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                            Notlar
                        </label>
                        <InputTextarea
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows={3}
                            className={classNames('w-full', { 'p-invalid': errors.notes })}
                        />
                        {errors.notes && (
                            <div className="text-red-500 dark:text-red-400 text-sm">{errors.notes}</div>
                        )}
                    </div>

                    <div className="flex items-center">
                        <Checkbox
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.checked)}
                            id="is_active"
                        />
                        <label htmlFor="is_active" className="ml-2 text-sm text-gray-700 dark:text-gray-200">
                            Aktif
                        </label>
                    </div>
                </form>
            </Dialog>
        </MainLayout>
    );
};

export default Index; 