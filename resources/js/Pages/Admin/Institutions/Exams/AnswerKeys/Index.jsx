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

export default function Index({ institution, answerKeys }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'examSchema.name': { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'schema.name',
        'created_at',
        'actions'
    ],'answerKeysTableColumns');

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
                <Link href={route('admin.institutions.exams.answer-keys.create', institution.id)}>
                    <Button
                        label="Yeni Cevap Anahtarı"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Cevap Anahtarı Ekle"
                        tooltipOptions={{ position: 'left' }}
                    />
                </Link>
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

    const handleEdit = (id) => {
        router.get(route('admin.institutions.exams.answer-keys.edit', [institution.id, id]));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu cevap anahtarını silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.exams.answer-keys.destroy', [institution.id, id]),{
                    onSuccess: () => {
                        router.reload({
                            only: ['answerKeys']
                        });
                    }
                });
            }
        });
    };

    const examSchemaBodyTemplate = (rowData) => {
        return rowData.schema?.name || '-';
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
                    onClick={() => router.get(route('admin.institutions.exams.answer-keys.show', [institution.id, rowData.id]))}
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
            field: 'name',
            header: 'Cevap Anahtarı Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Cevap Anahtarı Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'schema.name',
            header: 'Sınav Şeması',
            hidden: !selectedColumns.includes('schema.name'),
            filter: true,
            filterPlaceholder: 'Sınav Şeması Ara',
            body: examSchemaBodyTemplate,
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
            <Head title="Cevap Anahtarları" />
            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Cevap Anahtarları
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Kuruma ait cevap anahtarlarını bu sayfadan yönetebilirsiniz
                    </p>
                </div>

                <WhenVisible
                    data="answerKeys"
                    fallback={<LoadingSpinner />}
                >
                    {header}
                    <DataTable
                        value={answerKeys}
                        paginator
                        rows={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['name', 'examSchema.name']}
                        emptyMessage="Cevap anahtarı bulunamadı"
                        className="rounded-lg overflow-hidden"
                        dataKey="id"
                    >
                        {columns.map((col) => (
                            <Column key={col.field} {...col} />
                        ))}
                    </DataTable>
                </WhenVisible>

                <OverlayPanel ref={columnsRef} className="w-72">
                    <div className="space-y-2">
                        {columns.map((col) => (
                            <div key={col.field} className="flex items-center gap-2">
                                <Checkbox
                                    inputId={col.field}
                                    name="column"
                                    value={col.field}
                                    onChange={(e) => {
                                        let selectedCols = [...selectedColumns];
                                        if (e.checked)
                                            selectedCols.push(col.field);
                                        else
                                            selectedCols = selectedCols.filter(item => item !== col.field);
                                        setSelectedColumns(selectedCols);
                                    }}
                                    checked={selectedColumns.includes(col.field)}
                                />
                                <label htmlFor={col.field} className="text-sm">
                                    {col.header}
                                </label>
                            </div>
                        ))}
                    </div>
                </OverlayPanel>
            </div>
        </MainLayout>
    );
} 