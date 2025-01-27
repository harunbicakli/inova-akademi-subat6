import React, { useState } from 'react';
import { Link, usePage, WhenVisible } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Card } from 'primereact/card';
import { Accordion, AccordionTab } from 'primereact/accordion';
import LoadingSpinner from '@/Components/LoadingSpinner';
import dayjs from 'dayjs';
import { formatBytes } from '@/Utils';

export default function HomeworksTab() {
    const { institution, classroom } = usePage().props;
    const [selectedHomework, setSelectedHomework] = useState(null);
    const [showDialog, setShowDialog] = useState(false);

    const getFileIcon = (mimeType) => {
        if (mimeType?.startsWith('image/')) return 'image';
        if (mimeType?.includes('pdf')) return 'file-pdf';
        if (mimeType?.includes('word')) return 'file-word';
        if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) return 'file-excel';
        return 'file';
    };

    const onHide = () => {
        setShowDialog(false);
        setSelectedHomework(null);
    };

    const files = selectedHomework?.attachments.filter(a => a.type !== 'link') || [];
    const links = selectedHomework?.attachments.filter(a => a.type === 'link') || [];

    return (
        <WhenVisible data="homeworks" fallback={<LoadingSpinner />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {usePage().props.homeworks?.map((homework) => (
                    <Card
                        key={homework.id}
                        className="shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-primary"
                        onClick={() => {
                            setSelectedHomework(homework);
                            setShowDialog(true);
                        }}
                    >
                        <div className="flex flex-col gap-4">
                            <div className="flex justify-between items-start">
                                <h3 className="text-lg font-semibold line-clamp-2">{homework.title}</h3>
                                {homework.is_active ? (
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
                                {homework.content}
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                {homework.attachments?.length > 0 && (
                                    <div className="flex items-center gap-1">
                                        <i className="pi pi-paperclip" />
                                        <span>{homework.attachments.length} ek</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-1">
                                    <i className="pi pi-book" />
                                    <span>{homework.lesson.name}</span>
                                </div>
                            </div>

                            <div className="flex justify-between text-xs text-gray-400 mt-auto pt-4 border-t">
                                <span>{homework.created_by?.name}</span>
                                <span>{dayjs(homework.created_at).format('DD MMM YYYY')}</span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {showDialog && <Dialog 
                visible={showDialog} 
                onHide={onHide}
                header={selectedHomework?.title}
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
                        <Link href={route('admin.institutions.classrooms.homeworks.show', [
                            institution.id,
                            classroom.id,
                            selectedHomework?.id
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
                {selectedHomework && (
                    <div className="flex flex-col gap-6">
                        <div className="space-y-2">
                            <label className="font-medium">İçerik</label>
                            <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded whitespace-pre-wrap">
                                {selectedHomework.content}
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
                                                            onClick={() => window.open(route('download.file', [file.path]))}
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
                                                            <div className="truncate text-xs text-gray-500">{link.path}</div>
                                                        </div>
                                                        <Button
                                                            icon="pi pi-external-link"
                                                            rounded
                                                            text
                                                            size="small"
                                                            onClick={() => window.open(link.path, '_blank')}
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
                                {selectedHomework.created_by?.name} tarafından oluşturuldu
                            </div>
                            <div>
                                {dayjs(selectedHomework.created_at).format('DD MMMM YYYY HH:mm')}
                            </div>
                        </div>
                    </div>
                )}
            </Dialog>}
        </WhenVisible>
    );
} 