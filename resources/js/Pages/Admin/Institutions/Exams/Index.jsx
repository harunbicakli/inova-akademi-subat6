import React, { useState, useRef } from 'react';
import { Head, Link, router, Deferred } from '@inertiajs/react';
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

export default function Index({ institution, exams }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'answerKey.name': { value: null, matchMode: FilterMatchMode.CONTAINS },
        'examSchema.name': { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'answerKey.name',
        'examSchema.name',
        'exam_date',
        'is_active',
        'created_at',
        'actions'
    ],'institutionExamsTableColumns');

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
                <Link href={route('admin.institutions.exams.create', institution.id)}>
                    <Button
                        label="Yeni Sınav"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Sınav Ekle"
                        tooltipOptions={{ position: 'left' }}
                    />
                </Link>
                <Link href={route('admin.institutions.show', institution.id)}>
                    <Button
                        label="Geri Dön"
                        icon="pi pi-arrow-left"
                        size="small"
                        severity="secondary"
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
        router.get(route('admin.institutions.exams.edit', [institution.id, id]));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu sınavı silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.exams.destroy', [institution.id, id]),{
                    onSuccess: ({props}) => {
                       if(props.flash.error !== null){
                        router.reload({
                            only: ['exams']
                        });
                       }
                    }
                });
            }
        });
    };

    const answerKeyBodyTemplate = (rowData) => {
        return rowData.answer_key?.name || '-';
    };

    const examSchemaBodyTemplate = (rowData) => {
        return rowData.exam_schema?.name || '-';
    };

    const examDateBodyTemplate = (rowData) => {
        return rowData.exam_date ? new Date(rowData.exam_date).toLocaleDateString('tr-TR') : '-';
    };

    const isActiveBodyTemplate = (rowData) => {
        return rowData.is_active ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Aktif
            </span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Pasif
            </span>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Link href={route('admin.institutions.exams.show', [institution.id, rowData.id])}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded
                        size="small"
                        tooltip="Detay"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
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
    const typeBodyTemplate = (rowData) => {
        return rowData.type === "system" ? "Sistem" : "Kurum";
    };

    const columns = [
        {
            field: 'name',
            header: 'Sınav Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Sınav Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'type',
            header: 'Sınav Tipi',
            hidden: !selectedColumns.includes('type'),
            filter: true,
            filterPlaceholder: 'Sınav Tipi Ara',
            body: typeBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'answerKey.name',
            header: 'Cevap Anahtarı',
            hidden: !selectedColumns.includes('answerKey.name'),
            filter: true,
            filterPlaceholder: 'Cevap Anahtarı Ara',
            body: answerKeyBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'examSchema.name',
            header: 'Sınav Şeması',
            hidden: !selectedColumns.includes('examSchema.name'),
            filter: true,
            filterPlaceholder: 'Sınav Şeması Ara',
            body: examSchemaBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'exam_date',
            header: 'Sınav Tarihi',
            hidden: !selectedColumns.includes('exam_date'),
            sortable: true,
            body: examDateBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'is_active',
            header: 'Durum',
            hidden: !selectedColumns.includes('is_active'),
            sortable: true,
            body: isActiveBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_at',
            header: 'Oluşturulma Tarihi',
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
            className: 'dark:text-gray-200'
        }
    ];

    return (
        <MainLayout>
            <Head title={`${institution.name} - Sınavlar`} />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {institution.name} - Sınavlar
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Kuruma ait sınavları bu sayfadan yönetebilirsiniz.
                    </p>
                </div>

                <Deferred
                    data={['exams']}
                    fallback={<LoadingSpinner />}
                >
                    <div>
                        <OverlayPanel ref={columnsRef} className="w-72">
                            <div className="space-y-2">
                                <div className="font-medium">Görünür Sütunlar</div>
                                {columns.map((col) => (
                                    <div key={col.field} className="flex items-center">
                                        <Checkbox
                                            inputId={col.field}
                                            name="column_visibility"
                                            value={col.field}
                                            onChange={(e) => {
                                                let selectedCols = [...selectedColumns];
                                                if (e.checked) selectedCols.push(col.field);
                                                else selectedCols = selectedCols.filter(field => field !== col.field);
                                                setSelectedColumns(selectedCols);
                                            }}
                                            checked={selectedColumns.includes(col.field)}
                                        />
                                        <label htmlFor={col.field} className="ml-2">
                                            {col.header}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </OverlayPanel>
                        <div>
                            {header}
                            <DataTable
                                value={exams}
                                filters={filters}
                                globalFilterFields={['name', 'answerKey.name', 'examSchema.name']}
                                paginator
                                rows={10}
                                rowsPerPageOptions={[10, 25, 50]}
                                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                                currentPageReportTemplate="Toplam {totalRecords} sınavdan {first} ile {last} arası gösteriliyor"
                                emptyMessage="Sınav bulunamadı"
                                className="rounded-lg overflow-hidden"
                                removableSort
                                filterDisplay="row"
                            >
                                {columns.map((col) => (
                                    <Column key={col.field} {...col} />
                                ))}
                            </DataTable>
                        </div>
                    </div>
                </Deferred>
            </div>
        </MainLayout>
    );
} 