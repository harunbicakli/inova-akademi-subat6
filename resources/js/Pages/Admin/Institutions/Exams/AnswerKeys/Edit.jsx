import React, { useState, useEffect } from 'react';
import { Head, useForm, WhenVisible,usePage } from '@inertiajs/react';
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

export default function Edit({ institution }) {
    const { answer_key } = usePage().props;
    const [answers, setAnswers] = useState([]);
    const [bookTypes, setBookTypes] = useState([]);

    const { data, setData, put, processing, errors } = useForm({
        name: '',
        description: '',
        exam_schema_id: '',
        is_active: true,
        details: []
    });

    // Answer key yüklendiğinde
    useEffect(() => {
        if (answer_key) {
            setData({
                name: answer_key.name,
                description: answer_key.description,
                exam_schema_id: answer_key.exam_schema_id,
                is_active: answer_key.is_active,
            });

            // Kitapçık türlerini belirle
            const types = [...new Set(answer_key.details.map(d => d.book_number))];
            setBookTypes(types);

            // Cevapları düzenle
            const formattedAnswers = [];
            // Önce details'i id'ye göre sırala
            const sortedDetails = [...answer_key.details].sort((a, b) => a.id - b.id);
            
            sortedDetails.forEach(detail => {
                let answer = formattedAnswers.find(a => 
                    a.question_number === detail.question_number && 
                    a.lesson_id === detail.lesson_id
                );

                if (!answer) {
                    answer = {
                        question_number: detail.question_number,
                        lesson_id: detail.lesson_id,
                        lesson_name: answer_key.schema.details.find(d => d.lesson_id === detail.lesson_id)?.lesson.name,
                        answers: {},
                        topics: {}
                    };
                    formattedAnswers.push(answer);
                }

                answer.answers[detail.book_number] = detail.answer;
                answer.topics[detail.book_number] = detail.topic_id;
            });

            setAnswers(formattedAnswers);
        }
    }, [answer_key]);

    // Cevap değiştiğinde
    const handleAnswerChange = (questionNumber, bookType, value) => {
        const newAnswers = [...answers];
        const index = newAnswers.findIndex(a => a.question_number === questionNumber);
        if (index !== -1) {
            newAnswers[index].answers[bookType] = value.toUpperCase();
            setAnswers(newAnswers);
        }
    };
    useEffect(() => {
        const details = [];
        answers.forEach(answer => {
            Object.entries(answer.answers).forEach(([bookType, answerValue]) => {
                if (answerValue) {
                    details.push({
                        question_number: answer.question_number,
                        book_number: bookType,
                        answer: answerValue,
                        lesson_id: answer.lesson_id,
                        topic_id: answer.topics[bookType]
                    });
                }
            });
        });
        setData('details', details);
    }, [answers]);
    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.institutions.exams.answer-keys.update', [institution.id, answer_key.id]), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                router.reload({
                    only: ['answer_key']
                });
            }
        });
    };

    // Cevap tablosu için sütun başlıkları
    const dynamicColumns = [
        { field: 'question_number', header: 'Soru No' },
        { field: 'lesson_name', header: 'Ders' },
        ...bookTypes.map(type => ({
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
            <Head title="Cevap Anahtarı Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Cevap Anahtarı Düzenle
                    </h1>
                </div>

                <WhenVisible
                    data="answer_key"
                    fallback={<LoadingSpinner />}
                >
                    <Card>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <label className="font-medium">Ad</label>
                                    <IconField iconPosition="left">
                                        <InputIcon className="pi pi-file" />
                                        <InputText
                                            value={data.name}
                                            onChange={e => setData('name', e.target.value)}
                                            className={classNames('w-full', { 'p-invalid': errors.name })}
                                        />
                                    </IconField>
                                    {errors.name && <small className="text-red-500">{errors.name}</small>}
                                </div>

                                <div className="space-y-2">
                                    <label className="font-medium">Açıklama</label>
                                    <InputTextarea
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.description })}
                                        rows={3}
                                    />
                                    {errors.description && <small className="text-red-500">{errors.description}</small>}
                                </div>

                                <div className="flex flex-wrap gap-6">
                                    <div className="flex items-center">
                                        <Checkbox
                                            checked={data.is_active}
                                            onChange={e => setData('is_active', e.checked)}
                                            id="is_active"
                                        />
                                        <label htmlFor="is_active" className="ml-2 font-medium">
                                            Aktif
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {answers.length > 0 && (
                                <div className="mt-6">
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
                </WhenVisible>
            </div>
        </MainLayout>
    );
} 