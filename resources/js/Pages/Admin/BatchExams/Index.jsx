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
import { Dialog } from 'primereact/dialog';

export default function Index({ batch_exams }) {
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
        'institutions',
        'is_active',
        'created_at',
        'actions'
    ],'batchExamsTableColumns');

    const [selectedInstitutions, setSelectedInstitutions] = useState(null);
    const [institutionsDialogVisible, setInstitutionsDialogVisible] = useState(false);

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
                <Link href={route('admin.batch-exams.create')}>
                    <Button
                        label="Yeni Toplu Sınav"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Toplu Sınav Ekle"
                        tooltipOptions={{ position: 'left' }}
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
        router.get(route('admin.batch-exams.edit', id));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu toplu sınavı silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.batch-exams.destroy', id), {
                    onSuccess: () => {
                        router.reload({
                            only: ['batch_exams']
                        });
                    }
                });
            }
        });
    };

    const showInstitutionsDialog = (institutions) => {
        setSelectedInstitutions(institutions);
        setInstitutionsDialogVisible(true);
    };

    const answerKeyBodyTemplate = (rowData) => {
        return rowData.answer_key?.name || '-';
    };

    const examSchemaBodyTemplate = (rowData) => {
        return rowData.exam_schema?.name || '-';
    };

    const institutionsBodyTemplate = (rowData) => {
        const institutionCount = rowData.institutions?.length || 0;
        if (institutionCount === 0) return '-';

        return (
            <Button
                label={`${institutionCount} Kurum`}
                icon="pi pi-building"
                size="small"
                text
                severity="info"
                onClick={() => showInstitutionsDialog(rowData.institutions)}
            />
        );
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
                <Link href={route('admin.batch-exams.show', rowData.id)}>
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
            field: 'institutions',
            header: 'Kurumlar',
            hidden: !selectedColumns.includes('institutions'),
            body: institutionsBodyTemplate,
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
            <Head title="Toplu Sınavlar" />
            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Toplu Sınavlar
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Sistemdeki tüm toplu sınavları bu sayfadan yönetebilirsiniz
                    </p>
                </div>

                <WhenVisible
                    data="batch_exams"
                    fallback={<LoadingSpinner />}
                >
                    {header}
                    <DataTable
                        value={batch_exams}
                        paginator
                        rows={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['name', 'answerKey.name', 'examSchema.name']}
                        emptyMessage="Toplu sınav bulunamadı"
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

                <Dialog
                    header="Kurumlar"
                    visible={institutionsDialogVisible}
                    onHide={() => setInstitutionsDialogVisible(false)}
                    style={{ width: '50vw' }}
                    breakpoints={{ '960px': '75vw', '641px': '90vw' }}
                >
                    <div className="space-y-4">
                        {selectedInstitutions?.map((institution) => (
                            <div key={institution.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">
                                        {institution.name}
                                    </h3>
                                </div>
                                <Link href={route('admin.institutions.show', institution.id)}>
                                    <Button
                                        icon="pi pi-external-link"
                                        rounded
                                        text
                                        severity="info"
                                        size="small"
                                        tooltip="Kurum Detayı"
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                </Link>
                            </div>
                        ))}
                    </div>
                </Dialog>
            </div>
        </MainLayout>
    );
} 