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
import { Tooltip } from 'primereact/tooltip';

export default function Index({ papers }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        original_name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        "creator.name": { value: null, matchMode: FilterMatchMode.CONTAINS },
        "institution.name": { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'original_name',
        'lesson_count',
        'institution.name',
        'creator.name',
        'is_public',
        'actions'
    ],'opticalPaperTableColumns');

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
            <Link href={route('admin.optical-papers.create')}>
                <Button
                    label="Yeni Optik Form"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Optik Form Ekle"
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
        router.get(route('admin.optical-papers.edit', id));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu optik formu silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.optical-papers.destroy', id), {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        router.reload({ only: ['papers'] });
                    }
                });
            }
        });
    };

    const statusBodyTemplate = (rowData) => {
        if (rowData.is_public) {
            return <i 
                className="pi pi-globe text-green-500 tooltip-target-public"
                data-pr-tooltip="Herkese açık" 
                data-pr-position="right"
                data-pr-at="right top"
              />;
        } else {
            return <i 
                className="pi pi-lock text-red-500 tooltip-target-public" 
                data-pr-tooltip="Gizli.Sadece ekleyen kurum kullanabilir." 
                data-pr-position="right"
                data-pr-at="right top"
            />;
        }
    };

    const lessonCountBodyTemplate = (rowData) => {
        const lessonCount = rowData.areas?.filter(area => area.name === 'lesson').length || 0;
        return (
            <span>{lessonCount} Ders</span>
        );
    };
    const creatorBodyTemplate = (rowData) => {
        if (rowData.creator.role === 'institution') {
            return <Link href={route('admin.institutions.show', rowData.creator.id)} className="text-primary-500">{rowData.creator.name}</Link>;
        } else {
            return <span className="text-green-500">{rowData.creator.name}</span>;
        }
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
                    onClick={() => router.get(route('admin.optical-papers.show', rowData.id))}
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

    const institutionBodyTemplate = (rowData) => {
        if (rowData.institution) {
            return <Link 
                className="text-primary-500 hover:text-primary-600 hover:underline"
            href={route('admin.institutions.show', rowData.institution.id)}>{rowData.institution.name}</Link>;
        } else {
            return <>-</>;
        }
    };

    const columns = [
        {
            field: 'name',
            header: 'Form Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Form Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'original_name',
            header: 'Dosya Adı',
            hidden: !selectedColumns.includes('original_name'),
            filter: true,
            filterPlaceholder: 'Dosya Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'lesson_count',
            header: 'Ders Sayısı',
            hidden: !selectedColumns.includes('lesson_count'),
            sortable: true,
            body: lessonCountBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'institution.name',
            header: 'Kurum',
            hidden: !selectedColumns.includes('institution.name'),
            filter: true,
            filterPlaceholder: 'Kurum Ara',
            body: institutionBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'creator.name',
            header: 'Oluşturan',
            hidden: !selectedColumns.includes('creator.name'),
            filter: true,
            filterPlaceholder: 'Oluşturan Ara',
            body: creatorBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'is_public',
            header: 'Durum',
            hidden: !selectedColumns.includes('is_public'),
            sortable: true,
            body: statusBodyTemplate,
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
            <Head title="Optik Formlar" />
            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Optik Formlar
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sistemdeki tüm optik formları buradan yönetebilirsiniz.
                    </p>
                </div>

                <div className="rounded-lg">
                    {header}
                    <WhenVisible data="papers" fallback={<LoadingSpinner />}>

                        <Tooltip target=".tooltip-target-public"  />
                        <DataTable
                            value={papers}
                            dataKey="id"
                            paginator
                            rows={10}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            className="rounded-lg overflow-hidden"
                            emptyMessage="Kayıt bulunamadı."
                            filters={filters}
                            filterDisplay="row"
                            globalFilterFields={['name', 'original_name', 'creator.name']}
                            currentPageReportTemplate="{first} - {last} / {totalRecords}"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        >
                            {columns.map((col, index) => (
                                <Column key={index} {...col} />
                            ))}
                        </DataTable>
                    </WhenVisible>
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