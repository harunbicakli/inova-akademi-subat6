import React, { useState } from 'react';
import { Head, Link, usePage, WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Toolbar } from 'primereact/toolbar';
import { confirmDialog } from 'primereact/confirmdialog';
import { router } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dialog } from 'primereact/dialog';
import { toast } from 'react-hot-toast';

function Show() {
    const { batch_exam, detail } = usePage().props;
    const [activeIndex, setActiveIndex] = useState(0);
    const [showInstitutionsDialog, setShowInstitutionsDialog] = useState(false);

    const handleDelete = () => {
        confirmDialog({
            message: 'Bu toplu sınavı silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.batch-exams.destroy', batch_exam.id), {
                    onSuccess: () => {
                        toast.success('Toplu sınav başarıyla silindi');
                        router.visit(route('admin.batch-exams.index'));
                    },
                    onError: () => {
                        toast.error('Silme işlemi sırasında bir hata oluştu');
                    }
                });
            }
        });
    };

    const toolbar = (
        <div className="flex justify-between items-center mb-6">
            <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {batch_exam.name}
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Toplu sınav detay bilgileri
                </p>
            </div>
            <div className="flex gap-2">
                <Link href={route('admin.batch-exams.edit', batch_exam.id)}>
                    <Button
                        label="Düzenle"
                        icon="pi pi-pencil"
                        severity="secondary"
                        size="small"
                    />
                </Link>
                <Button
                    label="Sil"
                    icon="pi pi-trash"
                    severity="danger"
                    size="small"
                    onClick={handleDelete}
                />
            </div>
        </div>
    );

    const examSchemaTemplate = () => (
        <Tag value={detail.exam_schema.name} severity="info" />
    );

    const answerKeyTemplate = () => (
        <Link href={route('admin.institutions.exams.answer-keys.show', [detail.answer_key.institution_id, detail.answer_key.id])} className="no-underline">
            <Tag value={detail.answer_key.name} severity="success" />
        </Link>
    );

    const institutionsTemplate = () => (
        <div className="flex flex-wrap gap-2">
            {detail.institutions.map((institution) => (
                <Link key={institution.id} href={route('admin.institutions.show', institution.id)} className="no-underline">
                    <Tag value={institution.name} />
                </Link>
            ))}
        </div>
    );

    return (
        <>
            {toolbar}

            <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel header="Genel Bilgiler">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium mb-4">Sınav Bilgileri</h3>
                            <div className="flex flex-col gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Sınav Şeması</label>
                                    {examSchemaTemplate()}
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Cevap Anahtarı</label>
                                    {answerKeyTemplate()}
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Sınav Tarihi</label>
                                    <p className="text-sm text-gray-900 dark:text-gray-100">
                                        {batch_exam.exam_date ? new Date(batch_exam.exam_date).toLocaleString('tr-TR') : '-'}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Açıklama</label>
                                    <p className="text-sm text-gray-900 dark:text-gray-100">
                                        {batch_exam.description || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow col-span-2">
                            <h3 className="text-lg font-medium mb-4">Katılımcı Kurumlar</h3>
                            {institutionsTemplate()}
                        </div>
                    </div>
                </TabPanel>

                <TabPanel header="Kurum Sınavları">
                    <DataTable
                        value={detail.exams}
                        dataKey="id"
                        className="rounded-lg overflow-hidden bg-white dark:bg-gray-800 shadow"
                        emptyMessage="Sınav bulunamadı"
                        paginator
                        rows={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                        currentPageReportTemplate="Toplam {totalRecords} sınavdan {first} ile {last} arası gösteriliyor"
                        filterDisplay="row"
                    >
                        <Column 
                            field="institution.name" 
                            header="Kurum" 
                            sortable 
                            filter 
                            filterPlaceholder="Kurum ara"
                        />
                        <Column 
                            field="exam_date" 
                            header="Sınav Tarihi" 
                            sortable
                            body={(rowData) => rowData.exam_date ? new Date(rowData.exam_date).toLocaleString('tr-TR') : '-'} 
                        />
                        <Column 
                            field="is_active" 
                            header="Durum" 
                            sortable
                            body={(rowData) => (
                                <Tag 
                                    severity={rowData.is_active ? 'success' : 'danger'} 
                                    value={rowData.is_active ? 'Aktif' : 'Pasif'} 
                                />
                            )} 
                        />
                    </DataTable>
                </TabPanel>
            </TabView>
        </>
    );
}

export default function Wrapper() {
    return (
        <MainLayout>
            <Head title="Toplu Sınav Detayı" />
            
            <WhenVisible
                data={['detail']}
                fallback={<LoadingSpinner />}
            >
                <Show />
            </WhenVisible>
        </MainLayout>
    );
} 