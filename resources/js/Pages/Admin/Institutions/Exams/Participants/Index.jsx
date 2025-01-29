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

export default function Index({ institution, exam, participants }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'student.name': { value: null, matchMode: FilterMatchMode.CONTAINS },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'student.name',
        'correct_answers',
        'wrong_answers',
        'empty_answers',
        'net',
        'has_result',
        'created_at',
        'actions'
    ], 'examParticipantsTableColumns');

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
                <Link href={route('admin.institutions.exams.participants.create', [institution.id, exam.id])}>
                    <Button
                        label="Yeni Katılımcı"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Katılımcı Ekle"
                        tooltipOptions={{ position: 'left' }}
                    />
                </Link>
                <Link href={route('admin.institutions.exams.show', [institution.id, exam.id])}>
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
        router.get(route('admin.institutions.exams.participants.edit', [institution.id, exam.id, id]));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu katılımcıyı silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.exams.participants.destroy', [institution.id, exam.id, id]));
            }
        });
    };

    const studentBodyTemplate = (rowData) => {
        return rowData.student?.name || '-';
    };

    const correctAnswersBodyTemplate = (rowData) => {
        return rowData.correct_answers || 0;
    };

    const wrongAnswersBodyTemplate = (rowData) => {
        return rowData.wrong_answers || 0;
    };

    const emptyAnswersBodyTemplate = (rowData) => {
        return rowData.empty_answers || 0;
    };

    const netBodyTemplate = (rowData) => {
        return rowData.net;
    };

    const hasResultBodyTemplate = (rowData) => {
        return rowData.result ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Var
            </span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                Yok
            </span>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.created_at).toLocaleDateString('tr-TR');
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                {!rowData.result && (
                    <>
                        <Link href={route('admin.institutions.exams.participants.show', [institution.id, exam.id, rowData.id])}>
                            <Button
                                icon="pi pi-eye"
                                severity="info"
                                rounded
                                size="small"
                                tooltip="Görüntüle"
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
                    </>
                )}
            </div>
        );
    };

    const columns = [
        {
            field: 'student.name',
            header: 'Öğrenci',
            hidden: !selectedColumns.includes('student.name'),
            filter: true,
            filterPlaceholder: 'Öğrenci Ara',
            body: studentBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'correct_answers',
            header: 'Doğru',
            hidden: !selectedColumns.includes('correct_answers'),
            sortable: true,
            body: correctAnswersBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'wrong_answers',
            header: 'Yanlış',
            hidden: !selectedColumns.includes('wrong_answers'),
            sortable: true,
            body: wrongAnswersBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'empty_answers',
            header: 'Boş',
            hidden: !selectedColumns.includes('empty_answers'),
            sortable: true,
            body: emptyAnswersBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'net',
            header: 'Net',
            hidden: !selectedColumns.includes('net'),
            sortable: true,
            body: netBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'has_result',
            header: 'Sonuç',
            hidden: !selectedColumns.includes('has_result'),
            sortable: true,
            body: hasResultBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_at',
            header: 'Eklenme Tarihi',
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
            <Head title={`${exam.name} - Katılımcılar`} />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {exam.name} - Katılımcılar
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Sınav katılımcılarını bu sayfadan yönetebilirsiniz.
                    </p>
                </div>

                <Deferred
                    data={['participants']}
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

                        <DataTable
                            value={participants}
                            header={header}
                            filters={filters}
                            globalFilterFields={['student.name']}
                            paginator
                            rows={10}
                            rowsPerPageOptions={[10, 25, 50]}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate="Toplam {totalRecords} katılımcıdan {first} ile {last} arası gösteriliyor"
                            emptyMessage="Katılımcı bulunamadı"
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
                </Deferred>
            </div>
        </MainLayout>
    );
} 