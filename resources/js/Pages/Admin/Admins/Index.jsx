import React, { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Checkbox } from 'primereact/checkbox';
import { confirmDialog } from 'primereact/confirmdialog';
import { useLocalStorage } from "primereact/hooks";

export default function Index({ admins }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        email: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'email',
        'created_at',
        'actions'
    ],'adminTableColumns');

    const columnsRef = useRef(null);

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const renderHeader = () => {
        const leftContents = (
            <div className="flex gap-2">
                <IconField iconPosition="left" className="w-full md:w-96">
                    <InputIcon className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Ara..."
                        className="w-full"
                    />
                </IconField>
                <Button
                    icon="pi pi-cog"
                    rounded
                    outlined
                    severity="secondary"
                    onClick={(e) => columnsRef.current.toggle(e)}
                    tooltip="Sütunları Yönet"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        );

        const rightContents = (
            <Link href={route('admin.admins.create')}>
                <Button
                    label="Yeni Yönetici"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Yönetici Ekle"
                    tooltipOptions={{ position: 'left' }}
                />
            </Link>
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

    const handleEdit = (id) => {
        router.get(route('admin.admins.edit', id));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu yöneticiyi silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.admins.destroy', id));
            }
        });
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
                    onClick={() => handleEdit(rowData.id)}
                />
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(rowData.id)}
                />
            </div>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.created_at).toLocaleDateString('tr-TR');
    };

    const columns = [
        {
            field: 'name',
            header: 'Ad Soyad',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Ad Soyad Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'email',
            header: 'E-posta',
            hidden: !selectedColumns.includes('email'),
            filter: true,
            filterPlaceholder: 'E-posta Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_at',
            header: 'Kayıt Tarihi',
            hidden: !selectedColumns.includes('created_at'),
            sortable: true,
            body: dateBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'actions',
            header: 'İşlemler',
            hidden: !selectedColumns.includes('actions'),
            body: actionBodyTemplate,
            style: { width: '120px' },
            className: 'dark:text-gray-200'
        }
    ];

    return (
        <MainLayout>
            <Head title="Sistem Yöneticileri" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Sistem Yöneticileri
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sistem yöneticilerini listeleyin, ekleyin, düzenleyin veya silin.
                    </p>
                </div>

                <OverlayPanel ref={columnsRef} className="w-72">
                    <h3 className="font-medium mb-3">Görünür Sütunlar</h3>
                    <div className="flex flex-col gap-2">
                        {columns.map((col) => (
                            <div key={col.field} className="flex items-center">
                                <Checkbox
                                    inputId={col.field}
                                    name="column"
                                    value={col.field}
                                    onChange={(e) => {
                                        let selectedCols = [...selectedColumns];
                                        if (e.checked) selectedCols.push(e.value);
                                        else selectedCols.splice(selectedCols.indexOf(e.value), 1);
                                        setSelectedColumns(selectedCols);
                                    }}
                                    checked={selectedColumns.includes(col.field)}
                                />
                                <label htmlFor={col.field} className="ml-2 cursor-pointer">
                                    {col.header}
                                </label>
                            </div>
                        ))}
                    </div>
                </OverlayPanel>
                   <div>
                   {header}     
                <DataTable
                    value={admins}
                    filters={filters}
                    globalFilterFields={['name', 'email']}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 25, 50]}
                    paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                    currentPageReportTemplate="{first} - {last} / {totalRecords}"
                    emptyMessage="Kayıt bulunamadı."
                    className="rounded-lg overflow-hidden"
                    size="small"
                    stripedRows
                    removableSort
                    filterDisplay="row"
                >
                    {columns.map((col) => (
                        <Column key={col.field} {...col} />
                    ))}
                </DataTable>
                   </div>
            </div>
        </MainLayout>
    );
} 