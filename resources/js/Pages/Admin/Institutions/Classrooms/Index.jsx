import { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { FilterMatchMode } from 'primereact/api';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toolbar } from 'primereact/toolbar';
import { InputIcon } from 'primereact/inputicon';
import { IconField } from 'primereact/iconfield';
import MainLayout from '@/Layouts/MainLayout';
import toast from 'react-hot-toast';
import { useLocalStorage } from 'primereact/hooks';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Checkbox } from 'primereact/checkbox';

export default function Index({ institution, classrooms }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        code: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const columnsRef = useRef(null);
    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'code',
        'capacity',
        'teacher',
        'is_active',
        'created_at',
        'actions'
    ], 'classroomTableColumns');

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const handleDelete = (classroom) => {
        confirmDialog({
            message: 'Bu sınıfı silmek istediğinize emin misiniz?',
            header: 'Sınıf Silme',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.destroy', [institution.id, classroom.id]), {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success('Sınıf başarıyla silindi');
                    },
                });
            },
        });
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
                <Link href={route('admin.institutions.classrooms.create', institution.id)}>
                    <Button
                        label="Yeni Sınıf"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                    tooltip="Yeni Sınıf Ekle"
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

    const statusBodyTemplate = (classroom) => {
        return (
            <div className="flex align-items-center gap-2">
                <Tag 
                    value={classroom.is_active ? 'Aktif' : 'Pasif'} 
                    severity={classroom.is_active ? 'success' : 'danger'} 
                />
            </div>
        );
    };

    const capacityBodyTemplate = (classroom) => {
        return (
            <div className="flex align-items-center gap-2">
                <span>{classroom.student_count}</span>
                <span className="text-gray-400">/</span>
                <span>{classroom.capacity}</span>
            </div>
        );
    };

    const actionBodyTemplate = (classroom) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-eye"
                    severity="info"
                    rounded
                    size="small"
                    tooltip="Detay"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.show', [institution.id, classroom.id]))}
                />
                <Button
                    icon="pi pi-pencil"
                    severity="warning"
                    rounded
                    size="small"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.edit', [institution.id, classroom.id]))}
                />
                <Button 
                    icon="pi pi-trash" 
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(classroom)}
                />
            </div>
        );
    };
    const columns = [
        {
            field: 'name',
            header: 'Ad',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Ada göre ara...',
            sortable: true,
            className: 'dark:text-gray-200'
        },
        {
            field: 'code',
            header: 'Kod',
            hidden: !selectedColumns.includes('code'),
            filter: true,
            filterPlaceholder: 'Koda göre ara...',
            sortable: true,
            className: 'dark:text-gray-200'
        },
        {
            field: 'capacity',
            header: 'Kapasite',
            hidden: !selectedColumns.includes('capacity'),
            sortable: true,
            body: capacityBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'teacher',
            header: 'Öğretmen',
            hidden: !selectedColumns.includes('teacher'),
            sortable: true,
            body: (classroom) => classroom.teacher ? (
                <Link 
                    href={route('admin.teachers.show', classroom.teacher.id)} 
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                >
                    {classroom.teacher.name}
                </Link>
            ) : '-',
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
            header: 'Oluşturulma Tarihi',
            hidden: !selectedColumns.includes('created_at'),
            sortable: true,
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
            <Head title="Sınıf Yönetimi" />
            
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-semibold mb-1">Sınıf Yönetimi</h1>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {institution.name} kurumuna ait sınıfları bu sayfadan yönetebilirsiniz.
                        </p>
                    </div>
                </div>

                <div className="rounded-lg">
                    {header}
                    <DataTable
                        value={classrooms}
                        dataKey="id"
                        paginator
                        rows={10}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        className="rounded-lg overflow-hidden"
                        emptyMessage="Sınıf bulunamadı."
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['name', 'code']}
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