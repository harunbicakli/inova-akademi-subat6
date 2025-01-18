import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

export default function StudentTab() {
    const students = usePage().props.students;
    const studentColumns = [
        { field: 'name', header: 'Ad Soyad', className: 'dark:text-gray-200' },
        { field: 'email', header: 'E-posta', className: 'dark:text-gray-200' },
        { field: 'phone', header: 'Telefon', className: 'dark:text-gray-200' },
        { field: 'grade', header: 'Sınıf', className: 'dark:text-gray-200' },
        {
            field: 'is_active',
            header: 'Durum',
            className: 'dark:text-gray-200',
            body: (rowData) => (
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    {rowData.is_active ? 'Aktif' : 'Pasif'}
                </span>
            )
        },
        {
            field: 'actions',
            header: 'İşlemler',
            className: 'dark:text-gray-200',
            body: (rowData) => (
                <Link href={route('admin.students.show', rowData.id)}>
                    <Button 
                        icon="pi pi-eye" 
                        severity="info" 
                        rounded 
                        size="small"
                        tooltip="Öğrenci Detay"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
            )
        }
    ];

    return (
        <DataTable
            value={students}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25]}
            emptyMessage="Kayıt bulunamadı."
            className="rounded-lg overflow-hidden"
            currentPageReportTemplate="{first} - {last} / {totalRecords}"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        >
            {studentColumns.map((col, index) => (
                <Column key={index} {...col} />
            ))}
        </DataTable>
    );
} 