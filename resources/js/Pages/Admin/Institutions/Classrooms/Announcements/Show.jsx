import React, { useState } from 'react';
import { Head, Link, router, usePage, WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { formatBytes } from '@/Utils';
import { confirmDialog } from 'primereact/confirmdialog';
import { toast } from 'react-hot-toast';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { Dialog } from 'primereact/dialog';
import { TabView, TabPanel } from 'primereact/tabview';

dayjs.locale('tr');

// Ana komponent
export default function Show({ institution, classroom }) {
    const { announcement } = usePage().props;
    return (
        <MainLayout>
            <Head title={`${announcement.title} - Duyuru Detay`} />

            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {announcement.title} - {classroom.name} - Duyuru Detay
                    </h1>
                    <div className="flex gap-2">
                        <Link href={route('admin.institutions.classrooms.announcements.index', [institution.id, classroom.id])}>
                            <Button
                                type="button"
                                label="Geri Dön"
                                icon="pi pi-arrow-left"
                                severity="secondary"
                                size="small"
                            />
                        </Link>
                    </div>
                </div>
                <AnnouncementContent />
            </div>
        </MainLayout>
    );
}

// Alt komponent - Okuma durumu dialog'u
function ReadersDialog({ showDialog, onHide }) {
    const { readers_data,announcement } = usePage().props;

    // Okuma tarihi template
    const readAtTemplate = (rowData) => (
        <span>{dayjs(rowData.read_at).format('DD MMMM YYYY HH:mm')}</span>
    );

    const actionTemplate = (rowData) => (
        <Link href={route('admin.students.show', rowData.id)} target="_blank">
            <Button
                type="button"
                icon="pi pi-eye"
                severity="info"
                size="small"
                rounded
            />
        </Link>
    );

    return (
        <Dialog
            header="Okuma Durumu"
            visible={showDialog}
            onHide={onHide}
            style={{ width: '50vw' }}
            breakpoints={{ '960px': '75vw', '641px': '100vw' }}
        >
                <TabView className="w-full m-0">
                    <TabPanel header={`Okuyanlar (${readers_data.readers.length})`}>
                        <DataTable
                            value={readers_data.readers}
                            emptyMessage="Henüz kimse okumamış."
                            size="small"
                        >
                            <Column field="student.name" header="Öğrenci" />
                            <Column body={readAtTemplate} header="Okuma Tarihi" />
                            <Column body={actionTemplate} align="right" header="Detay" />
                        </DataTable>
                    </TabPanel>
                    <TabPanel header={`Okumayanlar (${readers_data.unread_students.length})`}>
                        <DataTable
                            value={readers_data.unread_students}
                            emptyMessage="Tüm öğrenciler okumuş."
                            size="small"
                        >
                            <Column field="name" header="Öğrenci" />
                            <Column body={actionTemplate} align="right" header="Detay" />
                        </DataTable>
                    </TabPanel>
                </TabView>
        </Dialog>
    );
}

// Alt komponent - Duyuru içeriği
function AnnouncementContent() {
    const { announcement } = usePage().props;
    const [showReadersDialog, setShowReadersDialog] = useState(false);

    // Dosya ve linkleri ayır
    const files = announcement.attachments.filter(a => a.type !== 'link');
    const links = announcement.attachments.filter(a => a.type === 'link');

    // Dosya tipi template
    const fileTypeTemplate = (rowData) => {
        let icon = 'file';
        let type = 'Dosya';

        if (rowData.type === 'image') {
            icon = 'image';
            type = 'Resim';
        } else if (rowData.mime_type) {
            if (rowData.mime_type.includes('pdf')) {
                icon = 'file-pdf';
                type = 'PDF';
            } else if (rowData.mime_type.includes('spreadsheet') || rowData.mime_type.includes('excel')) {
                icon = 'file-excel';
                type = 'Excel';
            } else if (rowData.mime_type.includes('word') || rowData.mime_type.includes('document')) {
                icon = 'file-word';
                type = 'Word';
            }
        }

        return (
            <div className="flex items-center gap-2">
                <i className={`pi pi-${icon} text-lg`} />
                <span className="text-xs text-gray-600">{type}</span>
            </div>
        );
    };

    // Dosya boyutu template
    const fileSizeTemplate = (rowData) => formatBytes(rowData.size);

    // Dosya indirme/link açma template
    const fileActionDownloadTemplate = (rowData) => (
        <Button
            type="button"
            icon={rowData.type === 'link' ? 'pi pi-external-link' : 'pi pi-download'}
            severity="secondary"
            text
            size="small"
            onClick={() => window.open(rowData.url, '_blank')}
        />
    );

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Duyuru İçeriği" className="shadow-sm">
                        <div className="flex flex-col gap-6">
                            <div className="space-y-2">
                                <label className="font-medium">Başlık</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                    {announcement.title}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">İçerik</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded whitespace-pre-wrap">
                                    {announcement.content}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Ekler</label>
                                <Accordion multiple>
                                    <AccordionTab 
                                        header={
                                            <div className="flex items-center gap-2">
                                                <i className="pi pi-file text-lg" />
                                                <span>Dosyalar ({files.length})</span>
                                            </div>
                                        }
                                    >
                                        <DataTable
                                            value={files}
                                            emptyMessage="Dosya eklenmemiş."
                                            size="small"
                                        >
                                            <Column body={fileTypeTemplate} header="Tür" style={{ width: '3rem' }} />
                                            <Column field="title" header="Dosya Adı" />
                                            <Column field="mime_type" header="MIME Type" />
                                            <Column body={fileSizeTemplate} header="Boyut" style={{ width: '8rem' }} />
                                            <Column body={fileActionDownloadTemplate} style={{ width: '4rem' }} />
                                        </DataTable>
                                    </AccordionTab>

                                    <AccordionTab
                                        header={
                                            <div className="flex items-center gap-2">
                                                <i className="pi pi-link text-lg" />
                                                <span>Linkler ({links.length})</span>
                                            </div>
                                        }
                                    >
                                        <DataTable
                                            value={links}
                                            emptyMessage="Link eklenmemiş."
                                            size="small"
                                        >
                                            <Column field="title" header="Başlık" />
                                            <Column field="url" header="URL" />
                                            <Column body={fileActionDownloadTemplate} style={{ width: '4rem' }} />
                                        </DataTable>
                                    </AccordionTab>
                                </Accordion>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card title="Duyuru Detayları" className="shadow-sm">
                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="font-medium">Oluşturan</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                    {announcement.created_by.name}
                                </div>
                            </div>

                            <div>
                                <label className="font-medium">Oluşturulma Tarihi</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                    {dayjs(announcement.created_at).format('DD MMMM YYYY HH:mm')}
                                </div>
                            </div>

                            <div>
                                <label className="font-medium">Durum</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                    {announcement.is_active ? 'Aktif' : 'Pasif'}
                                </div>
                            </div>

                            <div>
                                <label className="font-medium">Okuma Durumu</label>
                                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded flex items-center justify-between">
                                    <div>
                                        <span className="text-green-600 dark:text-green-400">{announcement.readers_count}</span> kişi okudu, 
                                        <span className="text-red-600 dark:text-red-400 ml-1">{announcement.unread_count}</span> kişi okumadı
                                    </div>
                                    <Button
                                        type="button"
                                        icon="pi pi-users"
                                        severity="secondary"
                                        text
                                        size="small"
                                        onClick={() => setShowReadersDialog(true)}
                                        tooltip="Detaylı okuma durumu"
                                        tooltipOptions={{ position: 'top' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
                                        
           {showReadersDialog &&  <WhenVisible data="readers_data" fallback={null}>
                <ReadersDialog 
                    showDialog={showReadersDialog} 
                    onHide={() => setShowReadersDialog(false)} 
                />
            </WhenVisible>}
        </>
    );
} 