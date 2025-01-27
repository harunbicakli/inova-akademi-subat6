import React, { useState } from 'react';
import { Head, Link, usePage, WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { formatBytes } from '@/Utils';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { classNames } from 'primereact/utils';
import { router } from '@inertiajs/react';

const HomeworkContent = () => {
    const { institution, classroom, homework } = usePage().props;
    const files = homework.attachments.filter(a => a.type !== 'link');
    const links = homework.attachments.filter(a => a.type === 'link');

    // Dosya tipi template
    const fileTypeTemplate = (rowData) => {
        let icon = 'file';
        let type = 'Dosya';

        if (rowData.type === 'image') {
            icon = 'image';
            type = 'Resim';
        } else if (rowData.mime_type?.includes('pdf')) {
            icon = 'file-pdf';
            type = 'PDF';
        } else if (rowData.mime_type?.includes('excel') || rowData.mime_type?.includes('spreadsheet')) {
            icon = 'file-excel';
            type = 'Excel';
        } else if (rowData.mime_type?.includes('word') || rowData.mime_type?.includes('document')) {
            icon = 'file-word';
            type = 'Word';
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

    // Dosya indirme template
    const fileDownloadTemplate = (rowData) => {
        if (rowData.type === 'link') return null;
        
        return (
            <Button
                type="button"
                icon="pi pi-download"
                text
                size="small"
                onClick={() => {
                    window.open(route('download.file', [rowData.path]));
                }}
            />
        );
    };

    // Link işlemi template
    const linkActionTemplate = (rowData) => {
        return (
            <Button
                type="button"
                icon="pi pi-external-link"
                text
                size="small"
                onClick={() => window.open(rowData.path, '_blank')}
            />
        );
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name} - Ödev Detayı
                    </h1>
                    <div className="flex gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                            <i className="pi pi-book" />
                            <span>{homework.lesson.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <i className="pi pi-calendar" />
                            <span>Son Teslim: {new Date(homework.due_date).toLocaleString('tr-TR')}</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.classrooms.homeworks.index', [
                        institution.id,
                        classroom.id
                    ])}>
                        <Button
                            icon="pi pi-arrow-left"
                            label="Geri Dön"
                            severity="secondary"
                            size="small"
                        />
                    </Link>
                </div>
            </div>

            <Card
                title={"Ödev İçeriği"}
            >
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-4">
                        <div className="prose dark:prose-invert max-w-none">
                            {homework.content}
                        </div>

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
                                >
                                    <Column body={fileTypeTemplate} header="Tür" style={{ width: '3rem' }} />
                                    <Column field="title" header="Dosya Adı" />
                                    <Column field="mime_type" header="MIME Type" />
                                    <Column body={fileSizeTemplate} header="Boyut" style={{ width: '8rem' }} />
                                    <Column body={fileDownloadTemplate} style={{ width: '4rem' }} />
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
                                >
                                    <Column field="title" header="Başlık" />
                                    <Column field="path" header="URL" />
                                    <Column body={linkActionTemplate} style={{ width: '4rem' }} />
                                </DataTable>
                            </AccordionTab>
                        </Accordion>
                    </div>
                </div>
            </Card>

            <WhenVisible
                data="answers"
                fallback={<LoadingSpinner />}
            >
                <HomeworkAnswers />
            </WhenVisible>
        </div>
    );
};

const HomeworkAnswers = () => {
    const { institution, classroom, homework, answers } = usePage().props;
    const [showDialog, setShowDialog] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);

    const files = selectedAnswer?.attachments.filter(a => a.type !== 'link') || [];
    const links = selectedAnswer?.attachments.filter(a => a.type === 'link') || [];

    // Dosya tipi template
    const fileTypeTemplate = (rowData) => {
        let icon = 'file';
        let type = 'Dosya';

        if (rowData.type === 'image') {
            icon = 'image';
            type = 'Resim';
        } else if (rowData.mime_type?.includes('pdf')) {
            icon = 'file-pdf';
            type = 'PDF';
        } else if (rowData.mime_type?.includes('excel') || rowData.mime_type?.includes('spreadsheet')) {
            icon = 'file-excel';
            type = 'Excel';
        } else if (rowData.mime_type?.includes('word') || rowData.mime_type?.includes('document')) {
            icon = 'file-word';
            type = 'Word';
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

    // Dosya indirme template
    const fileDownloadTemplate = (rowData) => {
        if (rowData.type === 'link') return null;
        
        return (
            <Button
                type="button"
                icon="pi pi-download"
                text
                size="small"
                onClick={() => {
                    window.open(route('download.file', [rowData.path]));
                }}
            />
        );
    };

    // Yanıt durumu template
    const answerStatusTemplate = (rowData) => {
        const submitted = rowData.submitted_at !== null;
        const late = submitted && new Date(rowData.submitted_at) > new Date(homework.due_date);

        return (
            <div className="flex items-center gap-2">
                <i className={classNames(
                    'pi text-lg',
                    {
                        'pi-check-circle text-green-500': submitted && !late,
                        'pi-exclamation-circle text-yellow-500': submitted && late,
                        'pi-times-circle text-red-500': !submitted
                    }
                )} />
                <span className="text-sm">
                    {submitted ? (late ? 'Geç Gönderildi' : 'Gönderildi') : 'Gönderilmedi'}
                </span>
            </div>
        );
    };

    // Yanıt puanı template
    const answerPointTemplate = (rowData) => {
        return rowData.point !== null ? rowData.point : '-';
    };

    // Yanıt detay butonu template
    const answerActionTemplate = (rowData) => {
        return (
            <Button
                type="button"
                icon="pi pi-eye"
                text
                size="small"
                onClick={() => {
                    setSelectedAnswer(rowData);
                    setShowDialog(true);
                }}
            />
        );
    };

    // Link işlemi template
    const linkActionTemplate = (rowData) => {
        return (
            <Button
                type="button"
                icon="pi pi-external-link"
                text
                size="small"
                onClick={() => window.open(rowData.path, '_blank')}
            />
        );
    };

    return (
        <>
            <Card
                title={"Öğrenci Yanıtları"}
            >
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-4">
                        <DataTable
                            value={answers}
                            emptyMessage="Henüz yanıt yok."
                        >
                            <Column field="student.user.name" header="Öğrenci" />
                            <Column body={answerStatusTemplate} header="Durum" />
                            <Column body={answerPointTemplate} header="Puan" style={{ width: '8rem' }} />
                            <Column body={answerActionTemplate} style={{ width: '4rem' }} />
                        </DataTable>
                    </div>
                </div>
            </Card>

            <Dialog
                visible={showDialog}
                onHide={() => setShowDialog(false)}
                header="Ödev Yanıtı"
                style={{ width: '50vw' }}
                maximizable
            >
                {selectedAnswer && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <i className="pi pi-user" />
                                <span>{selectedAnswer.student.user.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <i className="pi pi-calendar" />
                                <span>Gönderim: {new Date(selectedAnswer.submitted_at).toLocaleString('tr-TR')}</span>
                            </div>
                            {selectedAnswer.point !== null && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <i className="pi pi-star" />
                                    <span>Puan: {selectedAnswer.point}</span>
                                </div>
                            )}
                        </div>

                        <div className="prose dark:prose-invert max-w-none">
                            {selectedAnswer.content}
                        </div>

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
                                >
                                    <Column body={fileTypeTemplate} header="Tür" style={{ width: '3rem' }} />
                                    <Column field="title" header="Dosya Adı" />
                                    <Column field="mime_type" header="MIME Type" />
                                    <Column body={fileSizeTemplate} header="Boyut" style={{ width: '8rem' }} />
                                    <Column body={fileDownloadTemplate} style={{ width: '4rem' }} />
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
                                >
                                    <Column field="title" header="Başlık" />
                                    <Column field="path" header="URL" />
                                    <Column body={linkActionTemplate} style={{ width: '4rem' }} />
                                </DataTable>
                            </AccordionTab>
                        </Accordion>
                    </div>
                )}
            </Dialog>
        </>
    );
};

export default function Show({classroom}) {
    return (
        <MainLayout>
            <Head title="Ödev Detayı" />
            
            <WhenVisible
                data="homework"
                fallback={<LoadingSpinner />}
            >
                <HomeworkContent />
            </WhenVisible>
        </MainLayout>
    );
}