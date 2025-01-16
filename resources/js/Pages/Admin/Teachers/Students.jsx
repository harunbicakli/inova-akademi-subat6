import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { MultiSelect } from 'primereact/multiselect';
import { confirmDialog } from 'primereact/confirmdialog';
import toast from 'react-hot-toast';
import { Toolbar } from 'primereact/toolbar';

export default function Students({ teacher, availableStudents }) {
    const [filters, setFilters] = useState({ global: '', matchMode: 'contains' });
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [showDialog, setShowDialog] = useState(false);

    const { post, delete: destroy, setData } = useForm({
        student_ids: []
    });
    useEffect(() => {
        setData('student_ids', selectedStudents.map(s => s.id));
    }, [selectedStudents]);
    const handleAddStudents = () => {
        if (selectedStudents.length === 0) {
            toast.error('Lütfen öğrenci seçiniz.');
            return;
        }
        post(route('admin.teachers.students.store', teacher.id), {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedStudents([]);
                setShowDialog(false);
                toast.success('Öğrenciler başarıyla eklendi.');
            },
            onError: (errors) => {
                console.error('Hata:', errors);
                toast.error('Bir hata oluştu: ' + (errors.message || 'Bilinmeyen hata'));
            }
        });
    };

    const handleRemoveStudent = (student) => {
        confirmDialog({
            message: 'Bu öğrenciyi mentörlük listesinden çıkarmak istediğinize emin misiniz?',
            header: 'Öğrenci Bağlantısını Kaldır',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptClassName: 'p-button-danger',
            accept: () => {
                destroy(route('admin.teachers.students.destroy', [teacher.id, student.id]), {
                    onSuccess: () => toast.success('Öğrenci bağlantısı kaldırıldı.')
                });
            }
        });
    };

    const studentOptionTemplate = (option) => {
        return (
            <div className="flex items-center gap-2">
                <i className="pi pi-user text-gray-600 dark:text-gray-400"></i>
                <div>
                    <div>{option.name}</div>
                    <div className="text-sm text-gray-500">{option.institution?.name}</div>
                </div>
            </div>
        );
    };

    const dialogFooter = (
        <div className="flex justify-end gap-2">
            <Button
                label="İptal"
                icon="pi pi-times"
                size="small"
                severity="secondary"
                onClick={() => {
                    setSelectedStudents([]);
                    setShowDialog(false);
                }}
            />
            <Button
                label="Ekle"
                icon="pi pi-check"
                size="small"
                onClick={handleAddStudents}
            />
        </div>
    );
    const renderHeader = () => {
        const leftContents = (
            <div className="flex gap-2">
                <IconField iconPosition="left" className="w-full md:w-96">
                    <InputIcon className="pi pi-search" />
                    <InputText
                        value={filters.global}
                        onChange={(e) => setFilters({ ...filters, global: e.target.value })}
                        placeholder="Ara..."
                        className="w-full"
                    />
                </IconField>
            </div>
        );

        const rightContents = (
            <div className="flex gap-2">
            
                <Button
                    label="Öğrenci Ekle"
                    icon="pi pi-plus"
                    size="small"
                    onClick={() => setShowDialog(true)}
                    disabled={teacher.mentor_students?.length >= teacher.capacity}
                    tooltip={teacher.mentor_students?.length >= teacher.capacity ? 'Kapasite dolu' : 'Yeni öğrenci ekle'}
                    tooltipOptions={{ position: 'left' }}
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
    return (
        <MainLayout>
            <Head title={`${teacher.name} - Öğrenci Bağlantıları`} />
            
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {teacher.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Öğrenci bağlantıları yönetimi
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.teachers.show', teacher.id)}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            <>
                {header}

                <DataTable
                    value={teacher.mentor_students}
                    filters={filters}
                    globalFilterFields={['name', 'email', 'phone', 'institution.name']}
                    emptyMessage="Öğrenci bulunamadı."
                    className="rounded-lg overflow-hidden"
                    stripedRows
                    paginator
                    rows={10}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    currentPageReportTemplate="Sayfa {currentPage} / {totalPages} ({totalRecords} kayıt)"
                    rowsPerPageOptions={[10, 20, 50, 100]}
                >
                    <Column
                        field="name"
                        header="Ad Soyad"
                        sortable
                        body={(rowData) => (
                            <div className="flex items-center gap-2">
                                <i className="pi pi-user text-gray-600 dark:text-gray-400"></i>
                                <span>{rowData.name}</span>
                            </div>
                        )}
                    />
                    <Column
                        field="email"
                        header="E-posta"
                        sortable
                    />
                    <Column
                        field="phone"
                        header="Telefon"
                        sortable
                    />
                    <Column
                        field="institution.name"
                        header="Kurum"
                        sortable
                        body={(rowData) => {
                            return <Link href={route('admin.institutions.show', rowData.institution.id)}>{rowData.institution.name}</Link>
                        }}
                    />
                    <Column
                        field="pivot.created_at"
                        header="Bağlantı Tarihi"
                        sortable
                        body={(rowData) => new Date(rowData.pivot.created_at).toLocaleDateString('tr-TR')}
                    />
                    <Column
                        header="İşlemler"
                        body={(rowData) => (
                            <div className="flex gap-2">
                                <Link href={route('admin.students.show', rowData.id)}>
                                    <Button
                                        icon="pi pi-eye"
                                        rounded
                                        size="small"
                                        severity="info"
                                        tooltip="Görüntüle"
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                </Link>
                                <Button
                                    icon="pi pi-trash"
                                    rounded
                                    size="small"
                                    severity="danger"
                                    onClick={() => handleRemoveStudent(rowData)}
                                    tooltip="Bağlantıyı Kaldır"
                                    tooltipOptions={{ position: 'left' }}
                                />
                            </div>
                        )}
                    />
                </DataTable>
            </>

            <Dialog
                header="Öğrenci Seç"
                visible={showDialog}
                onHide={() => {
                    setSelectedStudents([]);
                    setShowDialog(false);
                }}
                footer={dialogFooter}
                className="w-full md:w-[800px]"
                breakpoints={{ '960px': '75vw', '640px': '100vw' }}
            >
                <div className="flex flex-col gap-4">
                    <div className="text-gray-600 dark:text-gray-400 text-sm">
                        Öğretmenin mentörlük yapacağı öğrencileri seçin. Birden fazla öğrenci seçebilirsiniz.
                        Sadece aktif ve henüz bir mentör öğretmeni olmayan öğrenciler listelenmektedir.
                        <br />
                        <span className="text-red-500">
                            Sadece aktif bağlantısı bulunan kurumlara ait öğrenciler listelenmektedir.
                        </span>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="students" className="font-medium text-gray-700 dark:text-gray-300">
                            Öğrenciler
                        </label>
                        <MultiSelect
                            id="students"
                            value={selectedStudents}
                            options={availableStudents}
                            onChange={(e) => setSelectedStudents(e.value)}
                            optionLabel="name"
                            placeholder="Öğrenci seçiniz..."
                            filter
                            filterPlaceholder="Ara..."
                            itemTemplate={studentOptionTemplate}
                            className="w-full"
                            display="chip"
                        />
                        <small className="text-gray-500 dark:text-gray-400">
                            Kalan kapasite: {teacher.capacity - teacher.mentor_students?.length} öğrenci
                        </small>
                    </div>
                </div>
            </Dialog>
        </MainLayout>
    );
} 