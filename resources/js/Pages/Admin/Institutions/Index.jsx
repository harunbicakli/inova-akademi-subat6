import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Link } from '@inertiajs/react';
import { confirmDialog } from 'primereact/confirmdialog';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { Dropdown } from 'primereact/dropdown';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useLocalStorage } from 'primereact/hooks';

const Index = ({ institutions }) => {
    // Filtreleme state'i
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        name: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        email: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        phone: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        'is_active': { value: null, matchMode: FilterMatchMode.EQUALS },
        'institution_code': { value: null, matchMode: FilterMatchMode.STARTS_WITH }
    });

    const [globalFilterValue, setGlobalFilterValue] = useState('');

    const [selectedColumns, setSelectedColumns] = useLocalStorage([
        'name',
        'email',
        'phone',
        'institution_code',
        'is_active',
        'actions'
    ], 'institutionTableColumns');

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu kurumu silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.destroy', id));
            }
        });
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Link href={route('admin.institutions.show', rowData.id)}>
                    <Button 
                        icon="pi pi-eye" 
                        severity="info"
                        rounded 
                        tooltip="Görüntüle"
                        size="small"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
                <Link href={route('admin.institutions.edit', rowData.id)}>
                    <Button 
                        icon="pi pi-pencil" 
                        severity="warning"
                        rounded 
                        tooltip="Düzenle"
                        size="small"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
                <Button 
                    icon="pi pi-trash" 
                    severity="danger"
                    rounded
                    onClick={() => handleDelete(rowData.id)}
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        );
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

    const renderHeader = () => {
        const leftContents = (
            <IconField iconPosition="left" className="w-full md:w-96">
                <InputIcon className="pi pi-search" />
                <InputText
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Ara..."
                    className="w-full"
                />
            </IconField>
        );

        const rightContents = (
            <Link href={route('admin.institutions.create')}>
                <Button 
                    label="Yeni Kurum" 
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Kurum Ekle"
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

    const columns = [
        {
            field: 'name',
            header: 'Kurum Adı',
            hidden: !selectedColumns.includes('name'),
            filter: true,
            filterPlaceholder: 'Kurum Adı Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'email',
            header: 'E-posta',
            hidden: !selectedColumns.includes('email'),
            filter: true,
            filterPlaceholder: 'E-posta Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'phone',
            header: 'Telefon',
            hidden: !selectedColumns.includes('phone'),
            filter: true,
            filterPlaceholder: 'Telefon Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'institution_code',
            header: 'Kurum Kodu',
            hidden: !selectedColumns.includes('institution_code'),
            filter: true,
            filterPlaceholder: 'Kurum Kodu Ara',
            className: 'dark:text-gray-200'
        },
        {
            field: 'is_active',
            header: 'Durum',
            body: statusBodyTemplate,
            filter: true,
            filterElement: options => (
                <Dropdown
                    value={options.value}
                    options={[
                        { label: 'Aktif', value: true },
                        { label: 'Pasif', value: false }
                    ]}
                    onChange={(e) => options.filterCallback(e.value)}
                    placeholder="Seçiniz"
                    className="p-column-filter"
                />
            ),
            className: 'dark:text-gray-200'
        },
        {
            body: actionBodyTemplate,
            header: 'İşlemler',
            style: { width: '120px' },
            className: 'dark:text-gray-200'
        }
    ];

    return (
        <MainLayout>
            <Head title="Kurumlar" />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Kurumlar</h1>
                </div>

                <div className="rounded-lg shadow">
                    {header}
                    <DataTable 
                        value={institutions} 
                        paginator 
                        rows={10}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        dataKey="id"
                        filters={filters}
                        filterDisplay="row"
                        globalFilterFields={['name', 'email', 'phone','address','tax_number','tax_office','user.name','user.email']}
                        emptyMessage="Kayıt bulunamadı."
                        className='rounded-lg overflow-hidden'
                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    >
                        {columns.map((column, index) => (
                            <Column key={index} {...column} />
                        ))}
                    </DataTable>
                </div>
            </div>
        </MainLayout>
    );
};

export default Index; 