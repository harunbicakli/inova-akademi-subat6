import React, { useState, useRef } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Calendar } from 'primereact/calendar';
import { formatBytes } from '@/Utils';
import { toast } from 'react-hot-toast';
import { confirmDialog } from 'primereact/confirmdialog';
import LessonSelect from '@/Components/LessonSelect';

export default function Edit({ institution, classroom, homework }) {
    const [showLinkDialog, setShowLinkDialog] = useState(false);
    const [linkForm, setLinkForm] = useState({ title: '', url: '' });
    const fileInputRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        title: homework.title,
        content: homework.content,
        lesson_id: homework.lesson_id,
        due_date: new Date(homework.due_date),
        is_active: homework.is_active,
        attachments: [], // Yeni eklenecek dosyalar için boş array
        existing_attachments: homework.attachments, // Mevcut dosyaları ayrı tutuyoruz,
        _method: 'put'
    });

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const newFiles = files.filter(file => {
            const isDuplicate = data.attachments.some(
                existing => existing.title === file.name && 
                           existing.size === file.size
            );
            
            if (isDuplicate) {
                toast.error(`${file.name} dosyası zaten eklenmiş.`);
                return false;
            }
            return true;
        });

        if (newFiles.length > 0) {
            const newAttachments = newFiles.map(file => ({
                type: file.type.startsWith('image/') ? 'image' : 'file',
                title: file.name,
                file: file,
                size: file.size,
                mime_type: file.type
            }));

            setData('attachments', [...data.attachments, ...newAttachments]);
        }
        
        e.target.value = '';
    };

    const handleLinkSubmit = () => {
        if (!linkForm.title || !linkForm.url) {
            toast.error('Lütfen tüm alanları doldurun.');
            return;
        }

        setData('attachments', [
            ...data.attachments,
            {
                type: 'link',
                title: linkForm.title,
                link: linkForm.url
            }
        ]);

        setLinkForm({ title: '', url: '' });
        setShowLinkDialog(false);
    };

    const confirmDeleteAttachment = (attachment) => {
        // Eğer mevcut bir dosya ise onay modalı göster
        if (attachment.id) {
            confirmDialog({
                message: 'Bu dosyayı silmek istediğinize emin misiniz?',
                header: 'Silme Onayı',
                icon: 'pi pi-exclamation-triangle',
                acceptLabel: 'Evet',
                rejectLabel: 'Hayır',
                acceptIcon: 'pi pi-check',
                rejectIcon: 'pi pi-times',
                accept: () => {
                    router.delete(route('admin.institutions.classrooms.homeworks.delete-attachment', [
                        institution.id,
                        classroom.id,
                        homework.id,
                        attachment.id
                    ]), {
                        onSuccess: ({props}) => {
                            if(props.flash.error === null){
                                // Başarılı silme işleminden sonra state'i güncelle
                                const newExistingAttachments = data.existing_attachments.filter(a => a.id !== attachment.id);
                                setData('existing_attachments', newExistingAttachments);
                            }
                        }
                    });
                }
            });
        } else {
            // Yeni eklenen dosya ise direkt state'den kaldır
            const newAttachments = data.attachments.filter(a => a !== attachment);
            setData('attachments', newAttachments);
        }
    };

    const handleSubmit = (e) => {
        console.log(data);
        e.preventDefault();
        post(route('admin.institutions.classrooms.homeworks.update', [
            institution.id,
            classroom.id,
            homework.id
        ]));
    };

    const linkDialogFooter = (
        <div>
            <Button label="İptal" icon="pi pi-times" onClick={() => setShowLinkDialog(false)} className="p-button-text" />
            <Button label="Ekle" icon="pi pi-check" onClick={handleLinkSubmit} />
        </div>
    );

    // Dosya ve linkleri ayır
    const files = [...data.existing_attachments.filter(a => a.type !== 'link'), ...data.attachments.filter(a => a.type !== 'link')];
    const links = [...data.existing_attachments.filter(a => a.type === 'link'), ...data.attachments.filter(a => a.type === 'link')];

    // Dosya tablosu için action template
    const fileActionTemplate = (rowData) => (
        <Button
            type="button"
            icon="pi pi-trash"
            severity="danger"
            text
            size="small"
            onClick={() => confirmDeleteAttachment(rowData)}
        />
    );

    // Link tablosu için action template
    const linkActionTemplate = (rowData) => (
        <Button
            type="button"
            icon="pi pi-trash"
            severity="danger"
            text
            size="small"
            onClick={() => confirmDeleteAttachment(rowData)}
        />
    );

    // Dosya durumu template
    const fileStatusTemplate = (rowData) => (
        <i className={classNames(
            'pi text-lg',
            { 'pi-check-circle text-green-500': rowData.id }, // Mevcut dosyalar için id var
            { 'pi-clock text-blue-500': !rowData.id } // Yeni dosyalar için id yok
        )} />
    );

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

    return (
        <MainLayout>
            <Head title={`${classroom.name} - Ödev Düzenle`} />

            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {classroom.name} - Ödev Düzenle
                    </h1>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Başlık</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-tag" />
                                    <InputText
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.title })}
                                    />
                                </IconField>
                                {errors.title && (
                                    <div className="text-red-500 text-sm">{errors.title}</div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <LessonSelect
                                    value={data.lesson_id}
                                    onChange={(e) => setData('lesson_id', e.value)}
                                    error={errors.lesson_id}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Son Teslim Tarihi</label>
                                <Calendar
                                    value={data.due_date}
                                    minDate={new Date()}
                                    onChange={(e) => setData('due_date', e.value)}
                                    showTime
                                    showIcon
                                    className={classNames('w-full', { 'p-invalid': errors.due_date })}
                                />
                                {errors.due_date && (
                                    <div className="text-red-500 text-sm">{errors.due_date}</div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <label className="font-medium">İçerik</label>
                                <InputTextarea
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    className={classNames('w-full', { 'p-invalid': errors.content })}
                                    rows={5}
                                />
                                {errors.content && (
                                    <div className="text-red-500 text-sm">{errors.content}</div>
                                )}
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-end gap-2">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        multiple
                                        accept="image/*,application/pdf,application/msword,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        onChange={handleFileChange}
                                    />
                                    <Button
                                        type="button"
                                        icon="pi pi-upload"
                                        label="Dosya Seç"
                                        size="small"
                                        severity="secondary"
                                        onClick={() => fileInputRef.current.click()}
                                    />
                                    <Button
                                        type="button"
                                        icon="pi pi-link"
                                        label="Link Ekle"
                                        size="small"
                                        severity="secondary"
                                        onClick={() => setShowLinkDialog(true)}
                                    />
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
                                            size="small"
                                        >
                                            <Column body={fileStatusTemplate} header="Durum" style={{ width: '3rem' }} />
                                            <Column body={fileTypeTemplate} header="Tür" style={{ width: '3rem' }} />
                                            <Column field="title" header="Dosya Adı" />
                                            <Column field="mime_type" header="MIME Type" />
                                            <Column body={fileSizeTemplate} header="Boyut" style={{ width: '8rem' }} />
                                            <Column body={fileActionTemplate} style={{ width: '4rem' }} />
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
                                            <Column body={fileStatusTemplate} header="Durum" style={{ width: '3rem' }} />
                                            <Column field="title" header="Başlık" />
                                            <Column field="path" header="URL" />
                                            <Column body={linkActionTemplate} style={{ width: '4rem' }} />
                                        </DataTable>
                                    </AccordionTab>
                                </Accordion>

                                {errors.attachments && (
                                    <div className="text-red-500 text-sm mt-2">{errors.attachments}</div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Link href={route('admin.institutions.classrooms.homeworks.index', [institution.id, classroom.id])}>
                                <Button 
                                    type="button"
                                    label="İptal" 
                                    icon="pi pi-times" 
                                    severity="secondary"
                                    size="small"
                                />
                            </Link>
                            <Button
                                type="submit"
                                label="Kaydet"
                                size="small"
                                icon="pi pi-save"
                                loading={processing}
                            />
                        </div>
                    </form>
                </Card>
            </div>

            <Dialog
                header="Link Ekle"
                visible={showLinkDialog}
                onHide={() => setShowLinkDialog(false)}
                footer={linkDialogFooter}
                style={{ width: '450px' }}
            >
                <div className="flex flex-col gap-4">
                    <div className="space-y-2">
                        <label className="font-medium">Başlık</label>
                        <IconField iconPosition="left">
                            <InputIcon className="pi pi-tag" />
                            <InputText
                                value={linkForm.title}
                                onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
                                className="w-full"
                            />
                        </IconField>
                    </div>
                    <div className="space-y-2">
                        <label className="font-medium">URL</label>
                        <IconField iconPosition="left">
                            <InputIcon className="pi pi-link" />
                            <InputText
                                value={linkForm.url}
                                onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                                className="w-full"
                            />
                        </IconField>
                    </div>
                </div>
            </Dialog>
        </MainLayout>
    );
} 