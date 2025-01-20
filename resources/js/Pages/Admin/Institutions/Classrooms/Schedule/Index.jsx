import { useState, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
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
import { WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { Dropdown } from 'primereact/dropdown';
const ScheduleList = () => {
    let { institution, classroom,schedules} = usePage().props;
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'academic_period.name': { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const handleDelete = (schedule) => {
        confirmDialog({
            message: 'Bu ders programını silmek istediğinize emin misiniz?',
            header: 'Ders Programı Silme',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.destroy', [schedule.institution_id, schedule.classroom_id, schedule.id]), {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success('Ders programı başarıyla silindi');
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
            </div>
        );

        const rightContents = (
            <div className="flex gap-2">
                <Link href={route('admin.institutions.classrooms.schedules.create', [institution.id, classroom.id])}>
                    <Button
                        label="Yeni Program"
                        icon="pi pi-plus"
                        size="small"
                        severity="success"
                        tooltip="Yeni Ders Programı Ekle"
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

    const statusBodyTemplate = (schedule) => {
        return (
            <Tag 
                value={schedule.is_active ? 'Aktif' : 'Pasif'} 
                severity={schedule.is_active ? 'success' : 'danger'} 
            />
        );
    };

    const actionBodyTemplate = (schedule) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-eye"
                    severity="info"
                    rounded
                    size="small"
                    tooltip="Detay"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.schedules.show', [institution.id, classroom.id, schedule.id]))}
                />
                <Button
                    icon="pi pi-book"
                    severity="help"
                    rounded
                    size="small"
                    tooltip="Ders Planları"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.schedules.curriculum.index', [institution.id, classroom.id,schedule.id]))}
                />
                <Button
                    icon="pi pi-pencil"
                    severity="warning"
                    rounded
                    size="small"
                    tooltip="Programı Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => router.get(route('admin.institutions.classrooms.schedules.slots.index', [institution.id, classroom.id, schedule.id]))}
                />
                <Button 
                    icon="pi pi-trash" 
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(schedule)}
                />
            </div>
        );
    };
    const dateBodyTemplate = (schedule) => {
        return new Date(schedule.created_at).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
    }
    const onStatusCellComplete = (event) => {
        let scheduleId = event.newRowData.id;
        let status = event.newRowData.is_active;
        router.put(route('admin.institutions.classrooms.schedules.update-status', [institution.id, classroom.id, scheduleId]), {
            is_active: status
        }, {
            preserveScroll: true,
            onSuccess: () => {
                router.reload({
                    only: ['schedules']
                })
            }
        });
    }
    const columns = [
        {
            field: 'academic_period.name',
            header: 'Akademik Dönem',
            filter: true,
            filterPlaceholder: 'Döneme göre ara...',
            sortable: true,
            className: 'dark:text-gray-200'
        },
        {
            field: 'is_active',
            header: 'Durum',
            sortable: true,
            body: statusBodyTemplate,
            editor: (options) => {
                    return  <Dropdown
                        value={options.value}
                        options={[
                            { label: 'Aktif', value: true },
                            { label: 'Pasif', value: false }
                        ]}
                        onChange={(e) => options.editorCallback(e.value)}
                        placeholder="Durum Seçiniz"
                        optionLabel="label"
                        itemTemplate={(option) => {
                            return <Tag value={option.label} severity={option.value ? 'success' : 'danger'}></Tag>;
                        }}
                />
            },
            onCellEditComplete: onStatusCellComplete,
            className: 'dark:text-gray-200'
        },
        {
            field: 'created_at',
            header: 'Oluşturulma Tarihi',
            sortable: true,
            body: dateBodyTemplate,
            className: 'dark:text-gray-200'
        },
        {
            field: 'actions',
            header: 'İşlemler',
            body: actionBodyTemplate,
            className: 'dark:text-gray-200'
        }
    ];

    return (
        <div className="rounded-lg">
            {header}
            <DataTable
                value={schedules}
                dataKey="id"
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                className="rounded-lg overflow-hidden"
                emptyMessage="Ders programı bulunamadı."
                filters={filters}
                filterDisplay="row"
                globalFilterFields={['academic_period.name']}
                editMode="cell"
                currentPageReportTemplate="{first} - {last} / {totalRecords}"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            >
                {columns.map((col, index) => (
                    <Column key={index} {...col} />
                ))}
            </DataTable>
        </div>
    );
};

export default function Index({ institution, classroom }) {
    return (
        <MainLayout>
            <Head title="Ders Programları" />
            
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-semibold mb-1">Ders Programları</h1>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {classroom.name} sınıfına ait ders programlarını bu sayfadan yönetebilirsiniz.
                        </p>
                    </div>
                </div>

                <WhenVisible
                    data="schedules"
                    fallback={<LoadingSpinner />}
                >
                    <ScheduleList />
                </WhenVisible>
            </div>
        </MainLayout>
    );
} 