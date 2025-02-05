import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { Accordion, AccordionTab } from 'primereact/accordion';
import OpticalPaperPreview from '@/Components/OpticalPaperPreview';
import StepperFieldSelector from '@/Components/StepperFieldSelector';

export default function MatchLessons({ temp, lessonAreas, institution }) {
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
    const [isValid, setIsValid] = useState(false);
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.optical-papers.finish', institution.id));
    };

    const handleAreasChange = (updatedAreas) => {
        setData('areas', updatedAreas);
    };

    return (
        <MainLayout>
            <Head title="Alan Eşleştirme" />

            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Alan Eşleştirme
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Optik form alanlarını derslerle eşleştirin.
                    </p>
                </div>

                <Card className="col-span-3">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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

                    </form>
                </Card>
                <Card>
                    <StepperFieldSelector
                        areas={data.areas.filter(area => area.name === 'lesson' || area.name === 'number')}
                        onChange={handleAreasChange}
                        errors={errors}
                        paper_details={temp.paper_details}
                        isValid={isValid}
                        setIsValid={setIsValid}
                    />

                    <form onSubmit={handleSubmit} className="flex justify-end gap-2 mt-4">
                        <Button
                            type="button"
                            label="İptal"
                            icon="pi pi-times"
                            severity="secondary"
                            size="small"
                            outlined
                            onClick={() => window.history.back()}
                        />
                        <Button
                            type="submit"
                            label="Kaydet"
                            icon="pi pi-check"
                            disabled={!isValid}
                            severity={isValid ? "success" : "secondary"}
                            size="small"
                            loading={processing}
                        />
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