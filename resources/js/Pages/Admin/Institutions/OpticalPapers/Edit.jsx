import React from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Accordion, AccordionTab } from 'primereact/accordion';
import LessonSelect from '@/Components/LessonSelect';
import OpticalPaperPreview from '@/Components/OpticalPaperPreview';
        
export default function Edit({ institution, paper }) {
    const { data, setData, put, processing, errors } = useForm({
        name: paper.name,
        is_public: paper.is_public,
        areas: paper.areas
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.institutions.optical-papers.update', [institution.id, paper.id]));
    };

    const handleLessonChange = (value, areaId) => {
        const updatedAreas = data.areas.map(area => {
            if (area.id === areaId) {
                return { ...area, lesson_id: value };
            }
            return area;
        });
        setData('areas', updatedAreas);
    };

    const lessonSelectTemplate = (rowData) => {
        if(rowData.name === 'lesson'){
            return (
                <LessonSelect
                    value={rowData.lesson_id}
                    onChange={(e) => handleLessonChange(e.value, rowData.id)}
                    error={errors[`areas.${rowData.id}.lesson_id`]}
                    hideLabel={true}
                />
            );
        }
        return null;
    };

    return (
        <MainLayout>
            <Head title="Optik Form Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Optik Form Düzenle
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Form bilgilerini ve ders eşleştirmelerini düzenleyin.
                    </p>
                </div>

                <Card className="col-span-3" title="Form Bilgileri">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Form Adı</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-file" />
                                    <InputText
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.name })}
                                    />
                                </IconField>
                                {errors.name && (
                                    <div className="text-red-500 text-sm">{errors.name}</div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                checked={data.is_public}
                                onChange={(e) => setData('is_public', e.checked)}
                                className={classNames({ 'p-invalid': errors.is_public })}
                            />
                            <label>Herkese Açık</label>
                            {errors.is_public && (
                                <div className="text-red-500 text-sm">{errors.is_public}</div>
                            )}
                        </div>

                        <DataTable
                            value={data.areas}
                            className="rounded-lg overflow-hidden"
                            showGridlines
                            stripedRows
                            size="small"
                        >
                            <Column field="order" header="Sıra" />
                            <Column field="name" header="Alan Adı" />
                            <Column field="total_length" header="Toplam Uzunluk(Karakter)" />
                            <Column field="allowed_chars" header="İzin Verilen Karakterler" />
                            <Column body={lessonSelectTemplate} header="Eşleştirilen Ders" />
                        </DataTable>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                label="İptal"
                                icon="pi pi-times"
                                severity="secondary"
                                size="small"
                                outlined
                                onClick={() => router.visit(route('admin.institutions.optical-papers.index', institution.id))}
                            />
                            <Button
                                type="submit"
                                label="Kaydet"
                                icon="pi pi-check"
                                size="small"
                                loading={processing}
                            />
                        </div>
                    </form>
                </Card>

                <Accordion>
                    <AccordionTab 
                        header={
                            <div className="flex items-center gap-2">
                                <i className="pi pi-image" />
                                <span>Form Önizleme</span>
                            </div>
                        }
                    >
                        <div className='overflow-scroll'>
                            <OpticalPaperPreview 
                                paper_details={paper.paper_details} 
                                areas={paper.areas}
                            />
                        </div>
                    </AccordionTab>
                </Accordion>
            </div>
        </MainLayout>
    );
}