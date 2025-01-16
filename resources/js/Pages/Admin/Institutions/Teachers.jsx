import React, { useState } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { classNames } from 'primereact/utils';
import { confirmDialog } from 'primereact/confirmdialog';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';

export default function Teachers({ institution, relationships, availableTeachers }) {
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [editingRelationship, setEditingRelationship] = useState(null);
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        'teacher.name': { value: null, matchMode: FilterMatchMode.CONTAINS },
        'teacher.email': { value: null, matchMode: FilterMatchMode.CONTAINS },
        'teacher.phone': { value: null, matchMode: FilterMatchMode.CONTAINS },
        notes: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');

    const { data, setData, post, put, processing, errors, reset } = useForm({
        teacher_id: '',
        notes: '',
        is_active: true
    });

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
            </div>
        );

        const rightContents = (
            <div className="flex gap-2">
                <Link href={route('admin.institutions.show', institution.id)}>
                    <Button
                        label="Geri Dön"
                        icon="pi pi-arrow-left"
                        severity="secondary"
                        size="small"
                    />
                </Link>
                <Button
                    label="Yeni Öğretmen"
                    icon="pi pi-plus"
                    severity="success"
                    size="small"
                    onClick={() => setShowAddDialog(true)}
                />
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

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.teachers.store', institution.id), {
            onSuccess: () => {
                setShowAddDialog(false);
                reset();
            }
        });
    };

    const handleEdit = (relationship) => {
        setEditingRelationship(relationship);
        setData({
            is_active: relationship.is_active,
            notes: relationship.notes
        });
        setShowEditDialog(true);
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        put(route('admin.institutions.teachers.update', [institution.id, editingRelationship.id]), {
            onSuccess: () => {
                setShowEditDialog(false);
                reset();
                setEditingRelationship(null);
            }
        });
    };

    const handleDelete = (id) => {
        confirmDialog({
            message: 'Bu öğretmen bağlantısını silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                let url = route('admin.institutions.teachers.destroy', [institution.id, id]);
                router.delete(url);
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
                <Link href={route('admin.teachers.show', rowData.teacher.id)}>
                    <Button
                        icon="pi pi-eye"
                        severity="info"
                        rounded
                        size="small"
                        tooltip="Öğretmen Detay"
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
                    onClick={() => handleEdit(rowData)}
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

    return (
        <MainLayout>
            <Head title={`${institution.name} - Öğretmen Bağlantıları`} />

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {institution.name} - Öğretmen Bağlantıları
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Kurumda çalışan öğretmenleri buradan yönetebilirsiniz.
                </p>
            </div>

            <div className='rounded-lg'> 
                {header}
                <DataTable 
                    value={relationships} 
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    className="rounded-lg overflow-hidden"
                    emptyMessage="Kayıt bulunamadı."
                    filters={filters}
                    filterDisplay="row"
                    globalFilterFields={['teacher.name', 'teacher.email', 'teacher.phone', 'notes']}
                    currentPageReportTemplate="{first} - {last} / {totalRecords}"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                >
                    <Column field="teacher.name" header="Ad Soyad" filter filterPlaceholder="Ad Soyad Ara"></Column>
                    <Column field="teacher.email" header="E-posta" filter filterPlaceholder="E-posta Ara"></Column>
                    <Column field="teacher.phone" header="Telefon" filter filterPlaceholder="Telefon Ara"></Column>
                    <Column field="is_active" header="Durum" body={statusBodyTemplate}></Column>
                    <Column field="notes" header="Notlar" filter filterPlaceholder="Not Ara"></Column>
                    <Column field="created_at" header="Oluşturulma"></Column>
                    <Column body={actionBodyTemplate} style={{ width: '120px' }}></Column>
                </DataTable>
            </div>

            {/* Yeni Öğretmen Dialog */}
            <Dialog
                visible={showAddDialog}
                onHide={() => {
                    setShowAddDialog(false);
                    reset();
                }}
                header="Yeni Öğretmen Bağlantısı"
                style={{ width: '450px' }}
                modal
                className="p-fluid"
            >
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="teacher_id">Öğretmen</label>
                        <Dropdown
                            id="teacher_id"
                            value={data.teacher_id}
                            onChange={(e) => setData('teacher_id', e.value)}
                            options={availableTeachers}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Öğretmen Seçin"
                            className={classNames({ 'p-invalid': errors.teacher_id })}
                        />
                        {errors.teacher_id && (
                            <small className="text-red-500">{errors.teacher_id}</small>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="notes">Notlar</label>
                        <InputTextarea
                            id="notes"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows={3}
                            className={classNames({ 'p-invalid': errors.notes })}
                        />
                        {errors.notes && (
                            <small className="text-red-500">{errors.notes}</small>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button
                            label="İptal"
                            icon="pi pi-times"
                            onClick={() => {
                                setShowAddDialog(false);
                                reset();
                            }}
                            severity="secondary"
                            type="button"
                            size="small"
                        />
                        <Button
                            label="Kaydet"
                            icon="pi pi-check"
                            type="submit"
                            loading={processing}
                            size="small"
                        />
                    </div>
                </form>
            </Dialog>

            {/* Düzenleme Dialog */}
            <Dialog
                visible={showEditDialog}
                onHide={() => {
                    setShowEditDialog(false);
                    reset();
                    setEditingRelationship(null);
                }}
                header="Öğretmen Bağlantısını Düzenle"
                style={{ width: '450px' }}
                modal
                className="p-fluid"
            >
                <form onSubmit={handleUpdate} className="flex flex-col gap-4 mt-4">
                    <div className="flex flex-col gap-2">
                        <label>Öğretmen</label>
                        <div className="text-gray-700 dark:text-gray-300">
                            {editingRelationship?.teacher.name}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <label>
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            <span className="ml-2">Aktif</span>
                        </label>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="edit_notes">Notlar</label>
                        <InputTextarea
                            id="edit_notes"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows={3}
                            className={classNames({ 'p-invalid': errors.notes })}
                        />
                        {errors.notes && (
                            <small className="text-red-500">{errors.notes}</small>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button
                            label="İptal"
                            icon="pi pi-times"
                            onClick={() => {
                                setShowEditDialog(false);
                                reset();
                                setEditingRelationship(null);
                            }}
                            severity="secondary"
                            type="button"
                            size="small"
                        />
                        <Button
                            label="Güncelle"
                            icon="pi pi-check"
                            type="submit"
                            loading={processing}
                            size="small"
                        />
                    </div>
                </form>
            </Dialog>
        </MainLayout>
    );
} 