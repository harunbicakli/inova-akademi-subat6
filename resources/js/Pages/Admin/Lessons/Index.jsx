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
import { Menu } from 'primereact/menu';

export default function Index({ lessons }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        code: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedLessons, setSelectedLessons] = useState([]);
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'code',
        'grade',
        'is_active',
        'actions'
    ],'lessonTableColumns');

    const columnsRef = useRef(null);
    const bulkMenuRef = useRef(null);

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const handleBulkDelete = () => {
        if (selectedLessons.length === 0) return;

        confirmDialog({
            message: 'Seçili dersleri silmek istediğinize emin misiniz?',
            header: 'Toplu Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.post(route('admin.lessons.bulk-destroy'), {
                    ids: selectedLessons.map(lesson => lesson.id)
                });
            }
        });
    };

    const handleBulkToggleActive = (isActive) => {
        if (selectedLessons.length === 0) return;

        router.post(route('admin.lessons.bulk-toggle-active'), {
            ids: selectedLessons.map(lesson => lesson.id),
            is_active: isActive
        });
    };

    const bulkMenuItems = [
        {
            label: 'Toplu İşlemler',
            items: [
                {
                    label: 'Aktif Et',
                    icon: 'pi pi-check-circle',
                    command: () => handleBulkToggleActive(true)
                },
                {
                    label: 'Deaktif Et',
                    icon: 'pi pi-times-circle',
                    command: () => handleBulkToggleActive(false)
                },
                {
                    label: 'Sil',
                    icon: 'pi pi-trash',
                    command: handleBulkDelete
                }
            ]
        }
    ];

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
                {selectedLessons.length > 0 && (
                    <Button
                        icon="pi pi-ellipsis-v"
                        rounded
                        outlined
                        severity="secondary"
                        onClick={(e) => bulkMenuRef.current.toggle(e)}
                        tooltip="Toplu İşlemler"
                        tooltipOptions={{ position: 'top' }}
                    />
                )}
            </div>
        );

        const rightContents = (
            <Link href={route('admin.lessons.create')}>
                <Button
                    label="Yeni Ders"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Ders Ekle"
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
        router.get(route('admin.lessons.edit', id));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu dersi silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.lessons.destroy', id));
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

    const gradeBodyTemplate = (rowData) => {
        return rowData.grade.sort().map(grade => (
            <span key={grade} className="px-2 py-1 rounded-full text-xs bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 mr-1">
                {grade}. Sınıf
            </span>
        ));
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

    const columns = [
        {
            field: 'name',
            header: 'Ders Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Ders Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'code',
            header: 'Ders Kodu',
            hidden: !selectedColumns.includes('code'),
            filter: true,
            filterPlaceholder: 'Ders Kodu Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'grade',
            header: 'Sınıflar',
            hidden: !selectedColumns.includes('grade'),
            body: gradeBodyTemplate,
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
            <Head title="Dersler" />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Dersler
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sistemdeki tüm dersleri buradan yönetebilirsiniz.
                    </p>
                </div>

                <div>
                    {header}
                    <DataTable
                        value={lessons}
                        selection={selectedLessons}
                        onSelectionChange={e => setSelectedLessons(e.value)}
                        dataKey="id"
                        paginator
                        rows={10}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        className="overflow-hidden"
                        emptyMessage="Kayıt bulunamadı."
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['name', 'code']}
                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    >
                        <Column 
                            selectionMode="multiple" 
                            headerStyle={{ width: '3rem' }}
                            className="dark:text-gray-200"
                        />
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

            <Menu model={bulkMenuItems} popup ref={bulkMenuRef} />
        </MainLayout>
    );
} 