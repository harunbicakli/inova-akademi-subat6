import React, { useState, useEffect } from 'react';
import { Head, useForm ,WhenVisible} from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
const BOOK_TYPES = [
    { label: 'A Kitapçığı', value: 'A' },
    { label: 'B Kitapçığı', value: 'B' },
    { label: 'C Kitapçığı', value: 'C' },
    { label: 'D Kitapçığı', value: 'D' },
    { label: 'E Kitapçığı', value: 'E' }
];

export default function Create({ exam_schemas,institution }) {
    const [selectedSchema, setSelectedSchema] = useState(null);
    const [answers, setAnswers] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        exam_schema_id: '',
        book_types: [],
        is_active: true,
        details: []
    });

    // Seçilen şema değiştiğinde
    useEffect(() => {
        if (data.exam_schema_id) {
            const schema = exam_schemas.find(s => s.id === data.exam_schema_id);
            setSelectedSchema(schema);
            
            // Cevap tablosunu hazırla
            if (schema) {
                const newAnswers = [];
                schema.details.forEach(detail => {
                    for (let i = 1; i <= detail.question_count; i++) {
                        newAnswers.push({
                            question_number: i,
                            lesson_id: detail.lesson_id,
                            lesson_name: detail.lesson.name,
                            answers: {}
                        });
                    }
                });
                setAnswers(newAnswers);
            }
        }
    }, [data.exam_schema_id]);

    // Kitapçık türleri değiştiğinde
    useEffect(() => {
        if (answers.length > 0) {
            const newAnswers = answers.map(answer => ({
                ...answer,
                answers: data.book_types.reduce((acc, type) => {
                    acc[type] = answer.answers[type] || '';
                    return acc;
                }, {})
            }));
            setAnswers(newAnswers);
        }
    }, [data.book_types]);

    // Cevap değiştiğinde
    const handleAnswerChange = (questionNumber, bookType, value) => {
        const newAnswers = [...answers];
        const index = newAnswers.findIndex(a => a.question_number === questionNumber);
        if (index !== -1) {
            newAnswers[index].answers[bookType] = value.toUpperCase();
            setAnswers(newAnswers);
        }
    };

    // Rastgele cevap doldurma
    const fillRandomAnswers = () => {
        const possibleAnswers = ['A', 'B', 'C', 'D', 'E'];
        const newAnswers = answers.map(answer => ({
            ...answer,
            answers: data.book_types.reduce((acc, type) => {
                acc[type] = possibleAnswers[Math.floor(Math.random() * possibleAnswers.length)];
                return acc;
            }, {...answer.answers})
        }));
        setAnswers(newAnswers);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if(data.book_types.length === 0){
            toast.error('Lütfen en az bir kitapçık türü seçiniz.');
            
            return;
        }
        // Detayları hazırla
        const details = [];
        answers.forEach(answer => {
            Object.entries(answer.answers).forEach(([bookType, answerValue]) => {
                if (answerValue) {
                    details.push({
                        question_number: answer.question_number,
                        book_number: bookType,
                        answer: answerValue,
                        lesson_id: answer.lesson_id
                    });
                }
            });
        });

        setData('details', details);
        post(route('admin.institutions.exams.answer-keys.store', institution.id),{
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                router.reload({
                    only: ['exam_schemas']
                });
            }
        });
    };

    // Cevap tablosu için sütun başlıkları
    const dynamicColumns = [
        { field: 'question_number', header: 'Soru No' },
        { field: 'lesson_name', header: 'Ders' },
        ...data.book_types.map(type => ({
            field: `answers.${type}`,
            header: `${type} Kitapçığı Cevabı`,
            body: (rowData) => (
                <InputText
                    value={rowData.answers[type] || ''}
                    onChange={(e) => handleAnswerChange(rowData.question_number, type, e.target.value)}
                    className="w-16 text-center"
                    maxLength={1}
                />
            )
        }))
    ];

    return (
        <MainLayout>
            <Head title="Yeni Cevap Anahtarı" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Cevap Anahtarı
                    </h1>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Ad</label>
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

                            <WhenVisible
                                data="exam_schemas"
                                fallback={<LoadingSpinner />}
                            >
                                <div className="space-y-2">
                                    <label className="font-medium">Sınav Şeması</label>
                                    <Dropdown
                                        value={data.exam_schema_id}
                                        onChange={(e) => setData('exam_schema_id', e.value)}
                                        options={exam_schemas}
                                        optionLabel="name"
                                        optionValue="id"
                                        placeholder="Sınav şeması seçin"
                                        className={classNames('w-full', { 'p-invalid': errors.exam_schema_id })}
                                    />
                                    {errors.exam_schema_id && (
                                        <div className="text-red-500 text-sm">{errors.exam_schema_id}</div>
                                    )}
                                </div>
                            </WhenVisible>

                            <div className="space-y-2">
                                <label className="font-medium">Kitapçık Türleri</label>
                                <MultiSelect
                                    value={data.book_types}
                                    onChange={(e) => setData('book_types', e.value)}
                                    options={BOOK_TYPES}
                                    placeholder="Kitapçık türlerini seçin"
                                    className={classNames('w-full', { 'p-invalid': errors.book_types })}
                                />
                                {errors.book_types && (
                                    <div className="text-red-500 text-sm">{errors.book_types}</div>
                                )}
                            </div>

                            <div className="col-span-2 space-y-2">
                                <label className="font-medium">Açıklama</label>
                                <InputTextarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className={classNames('w-full', { 'p-invalid': errors.description })}
                                    rows={3}
                                />
                                {errors.description && (
                                    <div className="text-red-500 text-sm">{errors.description}</div>
                                )}
                            </div>

                            <div className="col-span-2 flex flex-wrap gap-6">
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

                        {selectedSchema && data.book_types.length > 0 && (
                            <div className="mt-6">
                                <div className="flex justify-end mb-4">
                                    <Button
                                        label="Rastgele Doldur"
                                        icon="pi pi-refresh"
                                        severity="help"
                                        size="small"
                                        type="button"
                                        onClick={fillRandomAnswers}
                                    />
                                </div>
                                <DataTable
                                    value={answers}
                                    scrollable
                                    scrollHeight="400px"
                                    className="mt-4"
                                >
                                    {dynamicColumns.map((col, i) => (
                                        <Column key={i} field={col.field} header={col.header} body={col.body} />
                                    ))}
                                </DataTable>
                            </div>
                        )}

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