import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { formatBytes } from '@/Utils';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import { Link } from '@inertiajs/react';

dayjs.locale('tr');

// Duyuru detay modal komponenti
function AnnouncementDetailModal({ announcement, visible, onHide }) {
    const { institution } = usePage().props;
    // Dosya ve linkleri ayır
    const files = announcement.attachments.filter(a => a.type !== 'link');
    const links = announcement.attachments.filter(a => a.type === 'link');

    // Dosya ikonu belirle
    const getFileIcon = (mimeType) => {
        if (mimeType?.includes('pdf')) return 'file-pdf';
        if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return 'file-excel';
        if (mimeType?.includes('word') || mimeType?.includes('document')) return 'file-word';
        if (mimeType?.startsWith('image/')) return 'image';
        return 'file';
    };

    return (
        <Dialog
            header={announcement.title}
            visible={visible}
            onHide={onHide}
            style={{ width: '50vw' }}
            breakpoints={{ '960px': '75vw', '641px': '100vw' }}
            footer={
                <div className="flex justify-end gap-2">
                    <Button
                        label="Kapat"
                        icon="pi pi-times"
                        severity="secondary"
                        size="small"
                        onClick={onHide}
                    />
                    <Link href={route('admin.institutions.classrooms.announcements.show', [
                        institution.id,
                        announcement.classroom_id,
                        announcement.id
                    ])}>
                        <Button
                            label="Detaylı Görüntüle"
                            icon="pi pi-eye"
                            size="small"
                        />
                    </Link>
                    
                </div>
            }
        >
            <div className="flex flex-col gap-6">
                <div className="space-y-2">
                    <label className="font-medium">İçerik</label>
                    <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded whitespace-pre-wrap">
                        {announcement.content}
                    </div>
                </div>

                {(files.length > 0 || links.length > 0) && (
                    <div className="space-y-2">
                        <label className="font-medium">Ekler</label>
                        <Accordion multiple>
                            {files.length > 0 && (
                                <AccordionTab
                                    header={
                                        <div className="flex items-center gap-2">
                                            <i className="pi pi-file text-lg" />
                                            <span>Dosyalar ({files.length})</span>
                                        </div>
                                    }
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {files.map((file) => (
                                            <div
                                                key={file.id}
                                                className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                            >
                                                <i className={`pi pi-${getFileIcon(file.mime_type)} text-lg`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="truncate text-sm font-medium">{file.title}</div>
                                                    <div className="text-xs text-gray-500">{formatBytes(file.size)}</div>
                                                </div>
                                                <Button
                                                    icon="pi pi-download"
                                                    rounded
                                                    text
                                                    size="small"
                                                    onClick={() => window.open(file.download_url, '_blank')}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </AccordionTab>
                            )}

                            {links.length > 0 && (
                                <AccordionTab
                                    header={
                                        <div className="flex items-center gap-2">
                                            <i className="pi pi-link text-lg" />
                                            <span>Linkler ({links.length})</span>
                                        </div>
                                    }
                                >
                                    <div className="grid grid-cols-1 gap-4">
                                        {links.map((link) => (
                                            <div
                                                key={link.id}
                                                className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                            >
                                                <i className="pi pi-link text-lg" />
                                                <div className="flex-1 min-w-0">
                                                    <div className="truncate text-sm font-medium">{link.title}</div>
                                                    <div className="truncate text-xs text-gray-500">{link.url}</div>
                                                </div>
                                                <Button
                                                    icon="pi pi-external-link"
                                                    rounded
                                                    text
                                                    size="small"
                                                    onClick={() => window.open(link.url, '_blank')}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </AccordionTab>
                            )}
                        </Accordion>
                    </div>
                )}

                <div className="flex justify-between text-sm text-gray-500">
                    <div>
                        {announcement.created_by.name} tarafından oluşturuldu
                    </div>
                    <div>
                        {dayjs(announcement.created_at).format('DD MMMM YYYY HH:mm')}
                    </div>
                </div>
            </div>
        </Dialog>
    );
}

// Ana komponent
export default function AnnouncementsTab() {
    const { announcements } = usePage().props;
    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {announcements.map((announcement) => (
                <Card
                    key={announcement.id}
                    className="shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-primary"
                    onClick={() => setSelectedAnnouncement(announcement)}
                >
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                            <h3 className="text-lg font-semibold line-clamp-2">{announcement.title}</h3>
                            {announcement.is_active ? (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Aktif
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Pasif
                                </span>
                            )}
                        </div>

                        <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                            {announcement.content}
                        </p>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            {announcement.attachments_count > 0 && (
                                <div className="flex items-center gap-1">
                                    <i className="pi pi-paperclip" />
                                    <span>{announcement.attachments_count} ek</span>
                                </div>
                            )}
                            <div className="flex items-center gap-1">
                                <i className="pi pi-eye" />
                                <span>{announcement.readers_count} okuma</span>
                            </div>
                        </div>

                        <div className="flex justify-between text-xs text-gray-400 mt-auto pt-4 border-t">
                            <span>{announcement.created_by.name}</span>
                            <span>{dayjs(announcement.created_at).format('DD MMM YYYY')}</span>
                        </div>
                    </div>
                </Card>
            ))}

            {selectedAnnouncement && (
                <AnnouncementDetailModal
                    announcement={selectedAnnouncement}
                    visible={!!selectedAnnouncement}
                    onHide={() => setSelectedAnnouncement(null)}
                />
            )}
        </div>
    );
} 