import React, { useState, useRef } from 'react';
import { Head, Link, router, WhenVisible } from '@inertiajs/react';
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
import LoadingSpinner from '@/Components/LoadingSpinner';

export default function Index({ institution, classroom ,homeworks}) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        title: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'lesson.name': { value: null, matchMode: FilterMatchMode.CONTAINS },
        'created_by.name': { value: null, matchMode: FilterMatchMode.CONTAINS },
        content: { value: null, matchMode: FilterMatchMode.CONTAINS },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'title',
        'lesson',
        'created_by',
        'due_date',
        'is_active',
        'created_at',
        'actions'
    ], 'classroomHomeworksTableColumns');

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
                <Link href={route('admin.institutions.classrooms.homeworks.create', [institution.id, classroom.id])}>
                    <Button
                        label="Yeni Ödev"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Ödev Ekle"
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
    }

    const header = renderHeader();

    const handleEdit = (id) => {
        router.get(route('admin.institutions.classrooms.homeworks.edit', [institution.id, classroom.id, id]));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu ödevi silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.homeworks.destroy', [institution.id, classroom.id, id]));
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
                    onClick={() => router.get(route('admin.institutions.classrooms.homeworks.show', [institution.id, classroom.id, rowData.id]))}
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

    const dueDateBodyTemplate = (rowData) => {
        return new Date(rowData.due_date).toLocaleDateString('tr-TR');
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
            field: 'lesson.name',
            header: 'Ders',
            hidden: !selectedColumns.includes('lesson'),
            filter: true,
            filterPlaceholder: 'Ders Ara',
            body: (rowData) => rowData.lesson?.name,
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_by.name',
            header: 'Oluşturan',
            hidden: !selectedColumns.includes('created_by'),
            filter: true,
            filterPlaceholder: 'Oluşturan Ara',
            body: (rowData) => rowData.created_by?.name,
            className: 'dark:text-gray-200'
        },
        {
            field: 'due_date',
            header: 'Teslim Tarihi',
            hidden: !selectedColumns.includes('due_date'),
            sortable: true,
            body: dueDateBodyTemplate,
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
            <Head title={`${classroom.name} - Ödevler`} />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name} - Ödevler
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınıfa ait ödevleri buradan yönetebilirsiniz.
                    </p>
                </div>

                <div className="rounded-lg">
                    {header}
                    <WhenVisible
                        data="homeworks"
                        fallback={<LoadingSpinner />}
                    >
                        <DataTable
                            value={homeworks}
                            dataKey="id"
                            paginator
                            rows={10}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            className="rounded-lg overflow-hidden"
                            emptyMessage="Kayıt bulunamadı."
                            filters={filters}
                            filterDisplay="row"
                            globalFilterFields={['title', 'lesson.name', 'created_by.name']}
                            currentPageReportTemplate="{first} - {last} / {totalRecords}"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        >
                            {columns.map((col, index) => (
                                <Column key={index} {...col} />
                            ))}
                        </DataTable>
                    </WhenVisible>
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
            </div>
        </MainLayout>
    );
} 