import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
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
import LessonSelect from '@/Components/LessonSelect';

export default function Edit({ schema }) {
    // İlk yüklemede veritabanından gelen detayları kullan
    const initialDetails = schema.details.map(detail => ({
        lesson_id: detail.lesson_id,
        lesson_name: detail.lesson.name,
        question_count: parseInt(detail.question_count) || 0
    }));

    const { data, setData, put, processing, errors } = useForm({
        name: schema.name,
        description: schema.description,
        is_active: schema.is_active,
        details: initialDetails
    });

    const [lessons, setLessons] = useState([]);
    const [selectedLessons, setSelectedLessons] = useState(
        schema.details.map(detail => detail.lesson_id)
    );

    useEffect(() => {
        // İlk yükleme değilse (lessons değiştiğinde) çalışsın
        if (lessons.length > 0) {
            const selectedLessonDetails = selectedLessons.map(lessonId => {
                const lesson = lessons.find(l => l.id === lessonId);
                if (!lesson) return null;

                // Mevcut detayları koru
                const existingDetail = data.details.find(d => d.lesson_id === lessonId);
                return {
                    lesson_id: lesson.id,
                    lesson_name: lesson.name,
                    question_count: existingDetail ? (parseInt(existingDetail.question_count) || 0) : 0
                };
            }).filter(Boolean);

            setData('details', selectedLessonDetails);
        }
    }, [selectedLessons, lessons]);

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.batch-exams.exams.schemas.update', schema.id));
    };

    const handleQuestionCountChange = (rowData, value) => {
        const numericValue = parseInt(value) || 0;
        setData('details', data.details.map(detail => {
            if (detail.lesson_id === rowData.lesson_id) {
                return { ...detail, question_count: numericValue };
            }
            return detail;
        }));
    };

    const questionCountTemplate = (rowData) => (
        <div className="space-y-2">
            <IconField iconPosition="left">
                <InputIcon className="pi pi-hashtag" />
                <InputText
                    type="number"
                    min="0"
                    value={rowData.question_count}
                    onChange={(e) => handleQuestionCountChange(rowData, e.target.value)}
                    className={classNames('w-full', { 'p-invalid': errors[`details.${rowData.lesson_id}.question_count`] })}
                />
            </IconField>
            {errors[`details.${rowData.lesson_id}.question_count`] && (
                <div className="text-red-500 text-sm">{errors[`details.${rowData.lesson_id}.question_count`]}</div>
            )}
        </div>
    );

    return (
        <MainLayout>
            <Head title="Sınav Şeması Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Sınav Şeması Düzenle
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sınav şeması bilgilerini düzenleyin.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="font-medium">Şema Adı</label>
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

                            <div className="space-y-2">
                                <label className="font-medium">Açıklama</label>
                                <InputTextarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className={classNames('w-full', { 'p-invalid': errors.description })}
                                    rows={1}
                                    autoResize
                                />
                                {errors.description && (
                                    <div className="text-red-500 text-sm">{errors.description}</div>
                                )}
                            </div>

                            <div className="col-span-2 space-y-2">
                                <LessonSelect
                                    multiple
                                    value={selectedLessons}
                                    onChange={(e) => setSelectedLessons(e.value)}
                                    error={errors.details}
                                    getLessonState={(less) => setLessons(less)}
                                />
                            </div>

                            {data.details.length > 0 && (
                                <div className="col-span-2">
                                    <DataTable
                                        value={data.details}
                                        className="rounded-lg overflow-hidden"
                                        showGridlines
                                        stripedRows
                                        size="small"
                                    >
                                        <Column field="lesson_name" header="Ders" />
                                        <Column
                                            field="question_count"
                                            header="Soru Sayısı"
                                            body={questionCountTemplate}
                                        />
                                    </DataTable>
                                </div>
                            )}

                            <div className="col-span-2">
                                <div className="flex items-center">
                                    <Checkbox
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.checked)}
                                        id="is_active"
                                    />
                                    <label htmlFor="is_active" className="ml-2 font-medium">
                                        Aktif
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button
                                label="İptal"
                                icon="pi pi-times"
                                severity="secondary"
                                size="small"
                                type="button"
                                onClick={() => window.history.back()}
                            />
                            <Button
                                label="Kaydet"
                                icon="pi pi-check"
                                size="small"
                                loading={processing}
                                type="submit"
                            />
                        </div>
                    </form>
                </Card>
            </div>
        </MainLayout>
    );
} 