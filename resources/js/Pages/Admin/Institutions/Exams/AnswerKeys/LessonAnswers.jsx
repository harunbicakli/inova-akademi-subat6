import React, { useState, useEffect } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { classNames } from 'primereact/utils';
import toast from 'react-hot-toast';

function LessonAnswers() {
    const { institution, answer_key, lesson, answers, topics } = usePage().props;
    const [activeIndex, setActiveIndex] = useState(0);
    const [bookTypes, setBookTypes] = useState([]);
    const [formattedAnswers, setFormattedAnswers] = useState([]);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [loading, setLoading] = useState(false);

    // Kitapçık türlerini ve cevapları düzenle
    useEffect(() => {
        if (answers) {
            // Kitapçık türlerini belirle
            const types = [...new Set(answers.map(a => a.book_number))].sort();
            setBookTypes(types);

            // Cevapları kitapçık bazlı düzenle
            const formatted = {};
            types.forEach(type => {
                formatted[type] = answers
                    .filter(a => a.book_number === type)
                    .map(a => ({
                        id: a.id,
                        question_number: a.question_number,
                        answer: a.answer,
                        topic_id: a.topic_id
                    }))
                    .sort((a, b) => a.question_number - b.question_number);
            });
            setFormattedAnswers(formatted);

            // Seçili cevapları düzenle
            const selected = {};
            types.forEach(type => {
                selected[type] = answers
                    .filter(a => a.book_number === type)
                    .reduce((acc, curr) => {
                        acc[curr.id] = {
                            answer: curr.answer,
                            topic_id: curr.topic_id
                        };
                        return acc;
                    }, {});
            });
            setSelectedAnswers(selected);
        }
    }, [answers]);

    // Konu seçimi değiştiğinde
    const handleTopicChange = (answerId, topicId, bookType) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [bookType]: {
                ...prev[bookType],
                [answerId]: {
                    ...prev[bookType][answerId],
                    topic_id: topicId
                }
            }
        }));
    };

    // Kaydet
    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        // Seçili kitapçığın cevaplarını al
        const currentBookType = bookTypes[activeIndex];
        const updatedAnswers = Object.entries(selectedAnswers[currentBookType]).map(([id, data]) => ({
            id: parseInt(id),
            answer: data.answer,
            topic_id: data.topic_id
        }));

        router.put(
            route('admin.institutions.exams.answer-keys.lesson.update', [
                institution.id,
                answer_key.id,
                lesson.id
            ]),
            { answers: updatedAnswers },
            {
                preserveScroll: true,
                onSuccess: ({props}) => {
                    setLoading(false);
                },
                onError: () => {
                    setLoading(false);
                }
            }
        );
    };

    // DataTable sütunları
    const getColumns = (bookType) => [
        {
            field: 'question_number',
            header: 'Soru No',
            sortable: true,
            headerClassName: 'text-center',
            bodyClassName: 'text-center',
            style: { width: '100px' }
        },
        {
            field: 'answer',
            header: 'Cevap',
            body: (rowData) => (
                <div className="flex justify-center">
                    <Tag
                        value={rowData.answer}
                        severity="success"
                    />
                </div>
            ),
            headerClassName: 'text-center',
            bodyClassName: 'text-center',
            style: { width: '100px' }
        },
        {
            field: 'topic_id',
            header: 'Konu',
            body: (rowData) => (
                <Dropdown
                    value={selectedAnswers[bookType][rowData.id]?.topic_id || null}
                    options={topics}
                    onChange={(e) => handleTopicChange(rowData.id, e.value, bookType)}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="Konu Seçin"
                    className={classNames('w-full')}
                    filter
                    filterBy="filter"
                    showClear
                    virtualScrollerOptions={{ itemSize: 38 }}
                    itemTemplate={(option) => (
                        <div className="flex items-center gap-2">
                            <span>{option.name}</span>
                            <span className="text-gray-500 text-sm">{option.code}</span>
                            <span className="text-gray-500 text-sm">{option.grade}. Sınıf</span>
                        </div>
                    )}
                    valueTemplate={(selectedOption) => {
                        if (!selectedOption) return "Konu Seçin";
                        return (
                            <div className="flex items-center gap-2">
                                <span>{selectedOption.name}</span>
                                <span className="text-gray-500 text-sm">{selectedOption.code}</span>
                                <span className="text-gray-500 text-sm">{selectedOption.grade}. Sınıf</span>
                            </div>
                        );
                    }}
                />
            ),
            style: { width: '300px' }
        }
    ];

    return (
        <MainLayout>
            <Head title="Ders Konuları" />

            <div className="flex flex-col gap-6">
                {/* Başlık */}
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {lesson.name} Dersi Konuları
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {answer_key.name} cevap anahtarı için konu eşleştirmeleri
                    </p>
                </div>

                {/* Ana İçerik */}
                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                            {bookTypes.map((type) => (
                                <TabPanel key={type} header={`${type} Kitapçığı`}>
                                    <DataTable
                                        value={formattedAnswers[type]}
                                        scrollable
                                        scrollHeight="calc(100vh - 450px)"
                                        className="rounded-lg overflow-hidden"
                                        emptyMessage="Cevap bulunamadı"
                                        sortField="question_number"
                                        sortOrder={1}
                                    >
                                        {getColumns(type).map((col, i) => (
                                            <Column key={i} {...col} />
                                        ))}
                                    </DataTable>
                                </TabPanel>
                            ))}
                        </TabView>

                        {/* Butonlar */}
                        <div className="flex justify-end gap-3">
                            <Link href={route('admin.institutions.exams.answer-keys.show', [institution.id, answer_key.id])}>
                                <Button
                                    label="İptal"
                                    icon="pi pi-times"
                                    severity="secondary"
                                    size="small"
                                    type="button"
                                />
                            </Link>
                            <Button
                                label="Kaydet"
                                icon="pi pi-save"
                                loading={loading}
                                size="small"
                                type="submit"
                            />
                        </div>
                    </form>
                </Card>
            </div>
        </MainLayout>
    );
}

export default LessonAnswers; 