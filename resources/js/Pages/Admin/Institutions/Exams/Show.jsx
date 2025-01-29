import React from 'react';
import { Head, Link, router, usePage, Deferred } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { TabView, TabPanel } from 'primereact/tabview';
import LoadingSpinner from '@/Components/LoadingSpinner';

export default function Show() {
    const { institution, exam } = usePage().props;
    return (
        <MainLayout>
            <Head title={`${exam.name} - Sınav Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {exam.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınav detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.exams.edit', [institution.id, exam.id])}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.institutions.exams.index', institution.id)}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-file text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {exam.exam_schema?.name || '-'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Sınav Şeması</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-check-circle text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {exam.answer_key?.name || '-'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Cevap Anahtarı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-calendar text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {exam.exam_date ? new Date(exam.exam_date).toLocaleDateString('tr-TR') : '-'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Sınav Tarihi</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-verified text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {exam.is_active ? 'Aktif' : 'Pasif'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Durum</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Sol Kolon - Sınav Bilgileri */}
                <div className="lg:col-span-2 space-y-4">
                    <Card
                        className="shadow-sm"
                        title="Detaylar"
                    >
                        <TabView className="dark:bg-gray-800 m-0"
                            contentClassName="p-0"
                            scrollable
                        >
                            <TabPanel header="Sınav Bilgileri" leftIcon="pi pi-info-circle mr-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav Adı</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{exam.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav Şeması</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{exam.exam_schema?.name || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Cevap Anahtarı</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{exam.answer_key?.name || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav Tarihi</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">
                                            {exam.exam_date ? new Date(exam.exam_date).toLocaleDateString('tr-TR') : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                        <div className="mt-1">
                                            <Tag
                                                value={exam.is_active ? 'Aktif' : 'Pasif'}
                                                severity={exam.is_active ? 'success' : 'danger'}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sınav Tipi</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">
                                            {exam.type === 'system' ? 'Sistem' : 'Kurum'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Açıklama</p>
                                        <p className="mt-1 text-base text-gray-900 dark:text-white">{exam.description || '-'}</p>
                                    </div>
                                </div>
                            </TabPanel>

                            <TabPanel header="Katılımcılar" leftIcon="pi pi-users mr-2">
                                <Deferred
                                    data={['participants']}
                                    fallback={<LoadingSpinner />}
                                >
                                    <div className="p-4">
                                        {/* Katılımcılar tablosu buraya gelecek */}
                                        <p>Katılımcı listesi yakında eklenecek...</p>
                                    </div>
                                </Deferred>
                            </TabPanel>

                            <TabPanel header="Sonuçlar" leftIcon="pi pi-chart-bar mr-2">
                                <Deferred
                                    data={['results']}
                                    fallback={<LoadingSpinner />}
                                >
                                    <div className="p-4">
                                        {/* Sınav sonuçları tablosu buraya gelecek */}
                                        <p>Sınav sonuçları yakında eklenecek...</p>
                                    </div>
                                </Deferred>
                            </TabPanel>
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            <Link href={route('admin.institutions.exams.participants.index', [institution.id, exam.id])}>
                                <Button
                                    label="Katılımcıları Görüntüle"
                                    icon="pi pi-users"
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="success"
                                />
                            </Link>
                            <Link href={route('admin.institutions.exams.import.excel', [institution.id, exam.id])}>
                                <Button
                                    label="Excel İçe Aktar"
                                    icon="pi pi-file-excel"
                                className="p-button-outlined w-full"
                                size="small"
                                    severity="info"
                                />
                            </Link>
                            <Link href={route('admin.institutions.exams.import.fmt', [institution.id, exam.id])}>
                                <Button
                                    label="Fmt İçe Aktar"
                                    icon="pi pi-file"
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="info"
                                />
                            </Link>

                                <Button
                                    label="Excel İndir"
                                    icon="pi pi-file-excel"
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="help"
                                    onClick={() => {
                                        window.open(route('admin.institutions.exams.export.excel', [institution.id, exam.id]), '_blank');
                                    }}
                                />
                            <Button
                                label="Rapor Oluştur(Geliştirme Aşamasında)"
                                icon="pi pi-file-pdf"
                                className="p-button-outlined w-full"
                                size="small"
                                severity="warning"
                                onClick={() => {
                                    window.open(route('admin.institutions.exams.export.pdf', [institution.id, exam.id]), '_blank');
                                }}
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
}
