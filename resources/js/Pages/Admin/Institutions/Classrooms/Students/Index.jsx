import React, { useState } from 'react';
import { Head, Link, useForm, usePage, WhenVisible,router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { MultiSelect } from 'primereact/multiselect';
import { confirmDialog } from 'primereact/confirmdialog';
import { toast } from 'react-hot-toast';

export default function Index({ institution, classroom }) {
    const [filters, setFilters] = useState({ global: '', matchMode: 'contains' });

    const { data, setData, post, processing, reset } = useForm({
        student_ids: [],
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.classrooms.students.store', [institution.id, classroom.id]), {
            onSuccess: () => {
                reset();
                toast.success('Öğrenciler başarıyla eklendi.');
                router.reload();
            },
        });
    };

    const handleRemove = (student) => {
        confirmDialog({
            message: 'Bu öğrenciyi sınıftan çıkarmak istediğinize emin misiniz?',
            header: 'Öğrenci Çıkar',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.students.destroy', [institution.id, classroom.id, student.id]), {
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload();
                        }
                    },
                });
            },
        });
    };

    const renderHeader = (title) => {
        return (
            <div className="flex justify-between items-center mb-4">
                <div className="flex-1">
                    <IconField className="w-full md:w-96">
                        <InputIcon className="pi pi-search" />
                        <InputText
                            value={filters.global}
                            onChange={(e) => setFilters({ ...filters, global: e.target.value })}
                            placeholder="Öğrenci ara..."
                            className="w-full"
                        />
                    </IconField>
                </div>
            </div>
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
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
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sınıftan Çıkar"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleRemove(rowData)}
                />
            </div>
        );
    };

    const dateBodyTemplate = (rowData) => {
        return new Date(rowData.created_at).toLocaleDateString('tr-TR');
    };

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Öğrenci Yönetimi`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Öğrenci yönetimi
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.classrooms.show', [institution.id, classroom.id])}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            {/* İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-users text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{classroom.capacity}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kapasite</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-user text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{usePage().props.student_count}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Öğrenci Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-percentage text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {Math.round((usePage().props.student_count / classroom.capacity) * 100)}%
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Doluluk Oranı</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Öğrenci Listesi */}
                <div className="lg:col-span-2">
                    <Card title="Sınıf Öğrencileri" className="shadow-sm">
                    <DataTable
                                value={usePage().props.classroom_students}
                                paginator
                                rows={10}
                                rowsPerPageOptions={[10, 25, 50]}
                                filters={filters}
                                header={renderHeader}
                                emptyMessage="Kayıt bulunamadı."
                                className="rounded-lg overflow-hidden"
                                currentPageReportTemplate="{first} - {last} / {totalRecords}"
                                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            >
                                <Column 
                                    field="name" 
                                    header="Ad Soyad" 
                                    className="dark:text-gray-200"
                                />
                                <Column 
                                    field="email" 
                                    header="E-posta" 
                                    className="dark:text-gray-200"
                                />
                                <Column
                                    field="grade"
                                    header="Sınıf"
                                    className="dark:text-gray-200"
                                />
                                <Column
                                    body={actionBodyTemplate}
                                    style={{ width: '120px' }}
                                    className="dark:text-gray-200"
                                />
                            </DataTable>
                    </Card>
                </div>

                {/* Sağ Kolon - Öğrenci Ekleme */}
                <div>
                    <Card title="Öğrenci Ekle" className="shadow-sm">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div>
                                <label className="font-medium mb-1 block">Öğrenciler</label>
                                <MultiSelect
                                        value={data.student_ids}
                                        onChange={(e) => setData('student_ids', e.value)}
                                        options={usePage().props.available_students}
                                        optionLabel="name"
                                        optionValue="id"
                                        filter
                                        filterPlaceholder="Öğrenci ara..."
                                        placeholder="Öğrenci seçin"
                                        className="w-full"
                                        emptyFilterMessage="Öğrenci bulunamadı."
                                        emptyMessage="Öğrenci bulunamadı."
                                        itemTemplate={(option) => (
                                            <div className={option.has_classroom ? 'opacity-50 cursor-not-allowed' : ''}>
                                                <div>{option.name}</div>
                                                <div className="text-sm text-gray-500">{option.email}</div>
                                                {option.has_classroom && (
                                                    <div className="text-xs text-red-500">Zaten bir sınıfa kayıtlı</div>
                                                )}
                                            </div>
                                        )}
                                        disabled={usePage().props.available_students?.length === 0}
                                    />
                            </div>

                            <Button
                                label="Öğrencileri Ekle"
                                icon="pi pi-plus"
                                type="submit"
                                loading={processing}
                                disabled={data.student_ids.length === 0}
                            />
                        </form>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 