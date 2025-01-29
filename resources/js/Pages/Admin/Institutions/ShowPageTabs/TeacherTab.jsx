import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

export default function TeacherTab() {
    const teachers = usePage().props.teachers;
    
    const teacherStatusBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.teacher.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    Öğretmen: {rowData.teacher.is_active ? 'Aktif' : 'Pasif'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.pivot.is_active
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                }`}>
                    Bağlantı: {rowData.pivot.is_active ? 'Aktif' : 'Pasif'}
                </span>
            </div>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Link href={route('admin.teachers.show', rowData.id)}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded
                        size="small"
                        tooltip="Öğretmen Detay"
                        tooltipOptions={{ position: 'top' }}
                    />
                </Link>
            </div>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.pivot.created_at).toLocaleDateString('tr-TR');
    };

    return (
        <DataTable
            value={teachers}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25]}
            emptyMessage="Kayıt bulunamadı."
            className="rounded-lg overflow-hidden"
            currentPageReportTemplate="{first} - {last} / {totalRecords}"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        >
            <Column 
                field="teacher.name" 
                header="Ad Soyad" 
                className="dark:text-gray-200"
            />
            <Column 
                field="teacher.email" 
                header="E-posta" 
                className="dark:text-gray-200"
            />
            <Column 
                field="teacher.phone" 
                header="Telefon" 
                className="dark:text-gray-200"
            />
            <Column
                field="status"
                header="Durum"
                body={teacherStatusBodyTemplate}
                className="dark:text-gray-200"
            />
            <Column
                field="pivot.notes"
                header="Notlar"
                className="dark:text-gray-200"
            />
            <Column
                field="pivot.created_at"
                header="Kayıt Tarihi"
                body={dateBodyTemplate}
                className="dark:text-gray-200"
            />
            <Column
                body={actionBodyTemplate}
                style={{ width: '100px' }}
                className="dark:text-gray-200"
            />
        </DataTable>
    );
} 