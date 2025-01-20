import { Head, usePage,router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { confirmDialog } from 'primereact/confirmdialog';
import { WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import CreateModal from './Partials/CreateModal';
import EditModal from './Partials/EditModal';
import toast from 'react-hot-toast';

export default function Index() {
    const { institution, classroom, schedule, curriculums,weeks } = usePage().props;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCurriculum, setSelectedCurriculum] = useState(null);

    const handleDelete = (item) => {
        confirmDialog({
            message: 'Bu müfredat kaydını silmek istediğinize emin misiniz?',
            header: 'Müfredat Silme',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.curriculum.destroy', [
                    institution.id,
                    classroom.id,
                    schedule.id,
                    item.id
                ]), {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success('Müfredat başarıyla silindi');
                    },
                });
            }
        });
    };

    const actionTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-pencil"
                    severity="warning"
                    rounded
                    size="small"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => {
                        toast.error('Düzenleme işlemi henüz bitirilmemiştir.');
                        return;
                        setSelectedCurriculum(rowData);
                        setShowEditModal(true);
                    }}
                />
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(rowData)}
                />
            </div>
        );
    };

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Müfredat Yönetimi`} />

            <div className="flex flex-col gap-6">
                {/* Header Section */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Müfredat Yönetimi
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                            {classroom.name} sınıfı için {schedule.academic_period.name} dönemine ait {weeks.length} haftalık müfredatı yönetin.
                           <br />
                            Müfredatlar her ders programına özeldir.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            icon="pi pi-plus"
                            label="Yeni Hafta"
                            size="small"
                            severity="success"
                            onClick={() => setShowCreateModal(true)}
                        />
                        <Button
                            icon="pi pi-arrow-left"
                            label="Geri Dön"
                            size="small"
                            severity="secondary"
                            onClick={() => router.get(route('admin.institutions.classrooms.schedules.show', {
                                institution: institution.id,
                                classroom: classroom.id,
                                schedule: schedule.id
                            }))}
                        />
                    </div>
                </div>

                {/* Content Section */}
                <Card>
                    <WhenVisible
                        data="curriculums"
                        fallback={<LoadingSpinner />}
                    >
                        <DataTable
                            value={curriculums}
                            dataKey="id"
                            paginator
                            rows={10}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            className="rounded-lg overflow-hidden"
                            emptyMessage="Müfredat kaydı bulunamadı."
                            currentPageReportTemplate="{first} - {last} / {totalRecords}"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        >
                            <Column field="week_number" header="Hafta" sortable />
                            <Column field="lesson_count" header="Ders Sayısı" sortable />
                            <Column field="topic_count" header="Konu Sayısı" sortable />
                            <Column body={actionTemplate} header="İşlemler" />
                        </DataTable>
                    </WhenVisible>
                </Card>
            </div>

            <CreateModal
                visible={showCreateModal}
                onHide={() => setShowCreateModal(false)}
            />

            {selectedCurriculum && (
                <EditModal
                    visible={showEditModal}
                    onHide={() => {
                        setShowEditModal(false);
                        setSelectedCurriculum(null);
                    }}
                    curriculum={selectedCurriculum}
                />
            )}
        </MainLayout>
    );
} 