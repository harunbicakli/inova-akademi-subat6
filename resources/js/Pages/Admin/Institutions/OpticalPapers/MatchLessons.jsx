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

export default function MatchLessons({ institution, temp, lessonAreas }) {
    const { data, setData, post, processing, errors } = useForm({
        name: temp.name,
        is_public: temp.is_public,
        temp_path: temp.temp_path,
        original_name: temp.original_name,
        paper_details: temp.paper_details,
        areas: lessonAreas.map(area => ({
            ...area,
            lesson_id: null
        }))
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.optical-papers.finish', institution.id));
    };

    const handleLessonChange = (value, index) => {
        const updatedAreas = [...data.areas];
        updatedAreas[index].lesson_id = value;
        setData('areas', updatedAreas);
    };

    const lessonSelectTemplate = (rowData, { rowIndex }) => {
        if(rowData.name === 'lesson'){
            return (
                <LessonSelect
                    value={data.areas[rowIndex].lesson_id}
                    onChange={(e) => handleLessonChange(e.value, rowIndex)}
                    error={errors[`areas.${rowIndex}.lesson_id`]}
                    hideLabel={true}
                />
            );
        }
        return null;
    };

    return (
        <MainLayout>
            <Head title="Ders Eşleştirme" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Ders Eşleştirme
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Optik form alanlarını derslerle eşleştirin.
                    </p>
                </div>

               
                    <Card className="col-span-3" title="Form Bilgileri - Ders Eşleştirme">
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
                                    paper_details={temp.paper_details} 
                                    areas={temp.areas}
                                />
                            </div>
                    </AccordionTab>
                </Accordion>
            </div>
        </MainLayout>
    );
} 