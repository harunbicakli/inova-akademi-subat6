import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';

export default function ClassroomTab() {
    const { institution, classrooms } = usePage().props;

    return (
        <div className="card">
            <DataTable
                value={classrooms}
                paginator
                rows={10}
                rowsPerPageOptions={[10, 25, 50]}
                emptyMessage="Kayıt bulunamadı."
                className="rounded-lg overflow-hidden"
                currentPageReportTemplate="{first} - {last} / {totalRecords}"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            >
                <Column 
                    field="name" 
                    header="Ad" 
                    className="dark:text-gray-200"
                />
                <Column 
                    field="code" 
                    header="Kod" 
                    className="dark:text-gray-200"
                />
                <Column
                    header="Kapasite"
                    body={(rowData) => (
                        <div className="flex items-center gap-2">
                            <span>{rowData.student_count}</span>
                            <span className="text-gray-400">/</span>
                            <span>{rowData.capacity}</span>
                        </div>
                    )}
                    className="dark:text-gray-200"
                />
                <Column
                    header="Öğretmen"
                    body={(rowData) => rowData.teacher ? (
                        <Link 
                            href={route('admin.teachers.show', rowData.teacher.id)}
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 inline-flex items-center gap-1"
                        >
                            <i className="pi pi-user"></i>
                            {rowData.teacher.name}
                        </Link>
                    ) : '-'}
                    className="dark:text-gray-200"
                />
                <Column
                    header="Durum"
                    body={(rowData) => (
                        <Tag 
                            value={rowData.is_active ? 'Aktif' : 'Pasif'} 
                            severity={rowData.is_active ? 'success' : 'danger'} 
                        />
                    )}
                    className="dark:text-gray-200"
                />
                <Column
                    header="İşlemler"
                    body={(rowData) => (
                        <div className="flex gap-2">
                            <Link href={route('admin.institutions.classrooms.show', [institution.id, rowData.id])}>
                                <Button
                                    icon="pi pi-eye"
                                    severity="info"
                                    rounded
                                    size="small"
                                    tooltip="Detay"
                                    tooltipOptions={{ position: 'top' }}
                                />
                            </Link>
                        </div>
                    )}
                    style={{ width: '100px' }}
                    className="dark:text-gray-200"
                />
            </DataTable>
        </div>
    );
} 