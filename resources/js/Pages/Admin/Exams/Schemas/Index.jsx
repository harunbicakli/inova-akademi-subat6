import React, { useState, useRef } from 'react';
import { Head, Link, router, WhenVisible, usePage } from '@inertiajs/react';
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

export default function Index() {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.CONTAINS },
        description: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'description',
        'total_questions',
        'lesson_count',
        'is_active',
        'created_at',
        'actions'
    ], 'examSchemaTableColumns');

    const columnsRef = useRef(null);
    const { schemas } = usePage().props;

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
            <Link href={route('admin.batch-exams.exams.schemas.create')}>
                <Button
                    label="Yeni Şema"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Sınav Şeması Ekle"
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
        router.get(route('admin.batch-exams.exams.schemas.edit', id));
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu sınav şemasını silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.batch-exams.exams.schemas.destroy', id),{
                    onSuccess:({props}) => {
                        if(props.flash.error === null){
                            router.reload({
                                only:['schemas']
                            })
                        }
                    }
                });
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

    const totalQuestionsBodyTemplate = (rowData) => {
        return rowData.details.reduce((total, detail) => total + detail.question_count, 0);
    };

    const lessonCountBodyTemplate = (rowData) => {
        return rowData.details.length;
    };

    const columns = [
        {
            field: 'name',
            header: 'Şema Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Şema Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'description',
            header: 'Açıklama',
            hidden: !selectedColumns.includes('description'),
            filter: true,
            filterPlaceholder: 'Açıklama Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'total_questions',
            header: 'Toplam Soru',
            hidden: !selectedColumns.includes('total_questions'),
            body: totalQuestionsBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'lesson_count',
            header: 'Ders Sayısı',
            hidden: !selectedColumns.includes('lesson_count'),
            body: lessonCountBodyTemplate,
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
            header: 'Oluşturma Tarihi',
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
            <Head title="Sınav Şemaları" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Sınav Şemaları
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınav şemalarını görüntüleyin ve yönetin.
                    </p>
                </div>

                <div>
                    <WhenVisible data="schemas" fallback={<LoadingSpinner />}>


                        {header}
                        <DataTable
                            value={usePage().props.schemas}
                            paginator
                            rows={10}
                            rowsPerPageOptions={[10, 25, 50]}
                            filters={filters}
                            filterDisplay="row"
                            globalFilterFields={['name', 'description']}
                            emptyMessage="Sınav şeması bulunamadı."
                            className="rounded-lg overflow-hidden"
                            removableSort
                            dataKey="id"
                        >
                            {columns.map((col) => (
                                !col.hidden && (
                                    <Column
                                        key={col.field}
                                        field={col.field}
                                        header={col.header}
                                        sortable={col.sortable}
                                        filter={col.filter}
                                        filterPlaceholder={col.filterPlaceholder}
                                        body={col.body}
                                        style={col.style}
                                        className={col.className}
                                    />
                                )
                            ))}
                        </DataTable>
                    </WhenVisible>

                    <OverlayPanel ref={columnsRef} className="w-72">
                        <div className="space-y-2">
                            <div className="font-bold">Görünür Sütunlar</div>
                            {columns.map((col) => (
                                <div key={col.field} className="flex items-center gap-2">
                                    <Checkbox
                                        inputId={col.field}
                                        name="column"
                                        value={col.field}
                                        onChange={(e) => {
                                            let selectedCols = [...selectedColumns];
                                            if (e.checked) selectedCols.push(col.field);
                                            else selectedCols = selectedCols.filter(field => field !== col.field);
                                            setSelectedColumns(selectedCols);
                                        }}
                                        checked={selectedColumns.includes(col.field)}
                                    />
                                    <label htmlFor={col.field} className="cursor-pointer select-none">
                                        {col.header}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </OverlayPanel>
                </div>
            </div>
        </MainLayout>
    );
} 