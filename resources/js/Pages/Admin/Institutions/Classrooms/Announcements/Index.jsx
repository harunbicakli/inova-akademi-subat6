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

export default function Index({ institution, classroom, announcements }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        title: { value: null, matchMode: FilterMatchMode.CONTAINS },
        content: { value: null, matchMode: FilterMatchMode.CONTAINS },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'title',
        'content',
        'created_by',
        'readers_count',
        'unread_count',
        'is_active',
        'created_at',
        'actions'
    ], 'classroomAnnouncementsTableColumns');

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
            <div className="flex gap-2">
                <Link href={route('admin.institutions.classrooms.announcements.create', [institution.id, classroom.id])}>
                <Button
                    label="Yeni Duyuru"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Duyuru Ekle"
                        tooltipOptions={{ position: 'left' }}
                    />
                </Link>
                <Link href={route('admin.institutions.classrooms.show', [institution.id, classroom.id])}>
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

    const handleEdit = (id) => {
        router.get(route('admin.institutions.classrooms.announcements.edit', [institution.id, classroom.id, id]));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu duyuruyu silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.announcements.destroy', [institution.id, classroom.id, id]));
            }
        });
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

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-eye"
                    severity="info"
                    rounded
                    size="small"
                    tooltip="Detay"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.announcements.show', [institution.id, classroom.id, rowData.id]))}
                />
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
            field: 'title',
            header: 'Başlık',
            hidden: !selectedColumns.includes('title'),
            filter: true,
            filterPlaceholder: 'Başlık Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'content',
            header: 'İçerik',
            hidden: !selectedColumns.includes('content'),
            filter: true,
            filterPlaceholder: 'İçerik Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_by',
            header: 'Oluşturan',
            hidden: !selectedColumns.includes('created_by'),
            body: (rowData) => rowData.created_by.name,
            className: 'dark:text-gray-200'
        },
        {
            field: 'readers_count',
            header: 'Okuyan',
            hidden: !selectedColumns.includes('readers_count'),
            body: (rowData) => rowData.readers_count,
            className: 'dark:text-gray-200'
        },
        {
            field: 'unread_count',
            header: 'Okumayan',
            hidden: !selectedColumns.includes('unread_count'),
            body: (rowData) => rowData.unread_count,
            className: 'dark:text-gray-200'
        },
        {
            field: 'is_active',
            header: 'Durum',
            hidden: !selectedColumns.includes('is_active'),
            sortable: true,
            body: statusBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_at',
            header: 'Oluşturulma',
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
            <Head title={`${classroom.name} - Duyurular`} />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name} - Duyurular
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınıfa ait duyuruları buradan yönetebilirsiniz.
                    </p>
                </div>

                <div className="rounded-lg">
                    {header}
                    <DataTable
                        value={announcements}
                        dataKey="id"
                        paginator
                        rows={10}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        className="rounded-lg overflow-hidden"
                        emptyMessage="Kayıt bulunamadı."
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['title', 'content']}
                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    >
                        {columns.map((col, index) => (
                            <Column key={index} {...col} />
                        ))}
                    </DataTable>
                </div>
            </div>

            <OverlayPanel ref={columnsRef} showCloseIcon style={{ width: '300px' }}>
                <div className="flex items-center justify-start mb-3">
                    <span className="text-900 text-lg font-bold">Sütunlar ({selectedColumns.length})</span>
                </div>
                <div className="flex flex-col justify-center gap-2">
                    {columns.map((col, index) => {
                        return (
                            <div className="flex items-center" key={index}>
                                <Checkbox
                                    inputId={`column${index}`}
                                    checked={selectedColumns.includes(col.field)}
                                    onChange={(e) => {
                                        if (e.checked) {
                                            setSelectedColumns([...selectedColumns, col.field])
                                        } else {
                                            setSelectedColumns(selectedColumns.filter((c) => c !== col.field))
                                        }
                                    }}
                                />
                                <label htmlFor={`column${index}`} className="ml-2">{col.header}</label>
                            </div>
                        )
                    })}
                </div>
            </OverlayPanel>
        </MainLayout>
    );
} 