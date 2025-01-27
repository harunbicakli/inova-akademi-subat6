import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import OpticalPaperPreview from '@/Components/OpticalPaperPreview';

export default function Show({ paper, institution }) {
    const lessonBodyTemplate = (rowData) => {
        if (rowData.name === 'lesson') {
            return rowData.lesson?.name || '-';
        }
        return null;
    };

    const areaTypeBodyTemplate = (rowData) => {
        const types = {
            'identity': { label: 'Kimlik', severity: 'info' },
            'book_number': { label: 'Kitapçık', severity: 'warning' },
            'lesson': { label: 'Ders', severity: 'success' },
            'name_surname': { label: 'Ad Soyad', severity: 'help' }
        };

        return (
            <Tag 
                value={types[rowData.name]?.label || rowData.name} 
                severity={types[rowData.name]?.severity || 'info'}
            />
        );
    };

    return (
        <MainLayout>
            <Head title={`${paper.name} - Form Detay`} />

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {paper.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Optik form detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.optical-papers.edit', [institution.id, paper.id])}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.institutions.optical-papers.index', institution.id)}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-file text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{paper.areas.length}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Alan</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-book text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {paper.areas.filter(area => area.name === 'lesson').length}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ders Alanı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-eye text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {paper.is_public ? 'Evet' : 'Hayır'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Herkese Açık</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {new Date(paper.created_at).toLocaleDateString('tr-TR')}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt Tarihi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-6">
                {/* Sol Kolon - Form Bilgileri */}
                <div className="lg:col-span-2">
                    <Card title="Form Bilgileri" className="shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Form Adı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{paper.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Dosya Adı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    <a href={route('download.file', paper.path)} target="_blank" className="flex items-center gap-2 text-primary-500 hover:text-primary-600">
                                        {paper.original_name} <i className="pi pi-download ml-2"></i>
                                    </a>
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Oluşturan</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{paper.creator.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                <div className="mt-1">
                                    <Tag 
                                        value={paper.is_public ? 'Herkese Açık' : 'Özel'} 
                                        severity={paper.is_public ? 'success' : 'info'}
                                    />
                                </div>
                            </div>
                            {paper.description && (
                                <div className="col-span-2">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Açıklama</p>
                                    <p className="mt-1 text-base text-gray-900 dark:text-white">{paper.description}</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    <Card title="Form Alanları" className="shadow-sm mt-6">
                        <DataTable
                            value={paper.areas}
                            className="rounded-lg overflow-hidden"
                            showGridlines
                            stripedRows
                            size="small"
                        >
                            <Column field="order" header="Sıra" sortable />
                            <Column field="name" header="Alan Tipi" body={areaTypeBodyTemplate} sortable />
                            <Column field="x_start" header="X Başlangıç" sortable />
                            <Column field="x_end" header="X Bitiş" sortable />
                            <Column field="y_start" header="Y Başlangıç" sortable />
                            <Column field="y_end" header="Y Bitiş" sortable />
                            <Column field="total_length" header="Uzunluk" sortable />
                            <Column field="lesson.name" header="Ders" body={lessonBodyTemplate} sortable />
                        </DataTable>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Form Detayları" className="shadow-sm">
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kağıt Boyutu</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    {paper.paper_details.xl} x {paper.paper_details.yl}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Toplam Alan</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    {paper.areas.length} alan
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ders Alanı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    {paper.areas.filter(area => area.name === 'lesson').length} alan
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kimlik Alanı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    {paper.areas.filter(area => area.name === 'identity').length} alan
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kitapçık Alanı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">
                                    {paper.areas.filter(area => area.name === 'book_number').length} alan
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
                <div className="lg:col-span-3">
                <Card title="Form Önizleme" className="shadow-sm">
                        <div className='overflow-scroll'>
                            <OpticalPaperPreview 
                                paper_details={paper.paper_details} 
                                areas={paper.areas}
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 