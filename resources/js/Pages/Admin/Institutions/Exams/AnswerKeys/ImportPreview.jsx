import React, { useState, useMemo, useEffect } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { TabView, TabPanel } from 'primereact/tabview';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { Badge } from 'primereact/badge';
import { Message } from 'primereact/message';
import { toast } from 'react-hot-toast';
import {classNames} from 'primereact/utils';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { confirmDialog } from 'primereact/confirmdialog';
import { useTopics } from '@/requests/topics'
const ImportPreview = () => {
    const { getByLesson } = useTopics();
    const { importedData, schema, formData, institution } = usePage().props;
    const [initialized, setInitialized] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [topics, setTopics] = useState({});
    const lessons = useMemo(() => {
        return schema.details.map(detail => detail.lesson);
    }, [schema]);
    const getLessonsTopics = async () => {
        for(const lesson of lessons){
            const response = await getByLesson({ lesson_id: lesson.id });
            setTopics(prev => ({ ...prev, [lesson.id]: {...lesson, topics: response.data} }));
        }
        setInitialized(true);
        setLoading(false);
    };
    // Initial bookTypes'ı tespit et ve state olarak tut
    const [bookTypes, setBookTypes] = useState(() => 
        Object.keys(importedData).sort()
    );

    const { data, setData, post, processing } = useForm({
        name: formData.name,
        description: formData.description,
        exam_schema_id: formData.exam_schema_id,
        is_active: formData.is_active,
        details: []
    });

    // İlk yükleme ve form verilerinin hazırlanması
    useEffect(() => {
        if(!initialized){
            const details = [];
            bookTypes.forEach(bookType => {
            const lessons = importedData[bookType] || {};
            Object.entries(lessons).forEach(([lessonName, lessonData]) => {
                lessonData.forEach(row => {
                        details.push({
                            lesson_id: row.lesson_id,
                            question_number: row.question_number,
                            book_number: row.book_number,
                            answer: row.answer || '',
                            topic_id: row.topic_data?.id || null
                        });
                    });
                });
            });
            setData('details', details);
            getLessonsTopics();
        }
    }, [bookTypes]);

    // Validasyon durumlarını hesapla
    const validation = useMemo(() => {
        const result = {
            bookTypes: {},
            isValid: true
        };

        data.details.forEach(detail => {
            const bookType = detail.book_number;
            const lessonName = schema.details.find(d => d.lesson_id === detail.lesson_id)?.lesson.name;

            if (!result.bookTypes[bookType]) {
                result.bookTypes[bookType] = {
                    lessons: {},
                    isValid: true,
                    totalQuestions: 0,
                    answeredQuestions: 0
                };
            }

            if (!result.bookTypes[bookType].lessons[lessonName]) {
                result.bookTypes[bookType].lessons[lessonName] = {
                    isValid: true,
                    totalQuestions: 0,
                    answeredQuestions: 0,
                    emptyAnswers: []
                };
            }

            const lessonValidation = result.bookTypes[bookType].lessons[lessonName];
            lessonValidation.totalQuestions++;
            
            if (detail.answer) {
                lessonValidation.answeredQuestions++;
            } else {
                lessonValidation.emptyAnswers.push(detail.question_number);
            }

            lessonValidation.isValid = lessonValidation.totalQuestions === lessonValidation.answeredQuestions;
            result.bookTypes[bookType].totalQuestions++;
            result.bookTypes[bookType].answeredQuestions += detail.answer ? 1 : 0;

            if (!lessonValidation.isValid) {
                result.bookTypes[bookType].isValid = false;
                result.isValid = false;
            }
        });

        return result;
    }, [data.details]);

    const handleAnswerChange = (bookType, lessonId, questionNumber, value) => {
        setData('details', data.details.map(detail => {
            if (detail.book_number === bookType && 
                detail.lesson_id === lessonId && 
                detail.question_number === questionNumber) {
                return { ...detail, answer: value };
            }
            return detail;
        }));
    };
    const handleTopicChange = (bookType, lessonId, questionNumber, value) => {
        setData('details', data.details.map(detail => {
            if (detail.book_number === bookType && 
                detail.lesson_id === lessonId && 
                detail.question_number === questionNumber) {
                return { ...detail, topic_id: value };
            }
            return detail;
        }));
    };
    const handleDeleteBookType = (bookType) => {
        confirmDialog({
            message: `${bookType} kitapçığını silmek istediğinize emin misiniz?`,
            header: 'Kitapçık Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: () => {
                // bookTypes state'inden sil
                setBookTypes(prev => prev.filter(type => type !== bookType));
                let _details = data.details.filter(detail => detail.book_number !== bookType);
                setData('details', _details);
                setActiveTab(0);
                toast.success(`${bookType} kitapçığı başarıyla silindi.`);
            }
        });
    };

    const handleConfirm = () => {
        if (!validation.isValid) {
            toast.error('Lütfen tüm soruların cevaplarını doldurun!');
            return;
        }

        setLoading(true);
        post(route('admin.institutions.exams.answer-keys.store', institution.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setLoading(false)
        });
    };

    // Kitapçık ve ders verilerini data.details'den grupla
    const groupedDetails = useMemo(() => {
        const grouped = {};
        data.details.forEach(detail => {
            const bookType = detail.book_number;
            const lessonName = schema.details.find(d => d.lesson_id === detail.lesson_id)?.lesson.name;

            if (!grouped[bookType]) {
                grouped[bookType] = {};
            }
            if (!grouped[bookType][lessonName]) {
                grouped[bookType][lessonName] = [];
            }
            grouped[bookType][lessonName].push(detail);
        });
        return grouped;
    }, [data.details, schema.details]);

    const renderAnswerTable = (lessonData, bookType, lessonName) => {
        const lessonId = lessonData[0]?.lesson_id;
        const lessonValidation = validation.bookTypes[bookType]?.lessons[lessonName];
        
        const answerBodyTemplate = (rowData) => (
            <InputText
                value={rowData.answer || ''}
                onChange={(e) => handleAnswerChange(
                    bookType, 
                    lessonId, 
                    rowData.question_number, 
                    String(e.target.value).toUpperCase()
                )}
                placeholder="_"
                className={classNames("w-16 text-center", { 
                    "p-invalid": !rowData.answer
                })}
                maxLength={1}
            />
        );

        const topicDataTemplate = (rowData) => {
            const _topics = topics[rowData.lesson_id]?.topics;
            return <>
                    <Dropdown
                    value={rowData.topic_id}
                    options={_topics}
                    onChange={(e) => handleTopicChange(bookType, rowData.lesson_id, rowData.question_number, e.value)}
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
            </>
        };

        return (
            <>
                {!lessonValidation?.isValid && (
                    <Message 
                        severity="warn" 
                        text={`${lessonValidation?.emptyAnswers.length} soru cevaplanmamış: Soru ${lessonValidation?.emptyAnswers.join(', ')}`}
                        className="mb-2"
                    />
                )}
                <DataTable
                    value={lessonData}
                    className="rounded-lg overflow-hidden"
                    size="small"
                    stripedRows
                    showGridlines
                >
                    <Column 
                        field="question_number" 
                        header="Soru No" 
                        style={{ width: '100px' }}
                        className="text-center"
                    />
                    <Column 
                        field="answer" 
                        header="Cevap" 
                        body={answerBodyTemplate}
                        style={{ width: '120px' }}
                    />
                    <Column 
                        field="topic_id" 
                        header="Konu" 
                        body={topicDataTemplate}
                    />
                </DataTable>
            </>
        );
    };

    const renderTabHeader = (bookType) => {
        const bookValidation = validation.bookTypes[bookType];
        const progress = bookValidation ? 
            Math.round((bookValidation.answeredQuestions / bookValidation.totalQuestions) * 100) : 0;

        return (
            <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-2">
                    <span>{`Kitapçık ${bookType}`}</span>
                    <Badge 
                        value={`${progress}%`} 
                        severity={bookValidation?.isValid ? "success" : "warning"}
                    />
                </div>
                <Button
                    icon="pi pi-trash"
                    rounded
                    text
                    severity="danger"
                    size="small"
                    onClick={(e) => {
                        e.preventDefault();
                        handleDeleteBookType(bookType);
                    }}
                    className="p-1"
                />
            </div>
        );
    };

    const renderLessonHeader = (lessonName, bookType) => {
        const lessonValidation = validation.bookTypes[bookType]?.lessons[lessonName];
        const progress = lessonValidation ? 
            Math.round((lessonValidation.answeredQuestions / lessonValidation.totalQuestions) * 100) : 0;

        return (
            <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${lessonValidation?.isValid ? 'text-green-600' : 'text-red-600'}`}>
                    {lessonName}
                </h3>
                <Badge 
                    value={`${progress}%`} 
                    severity={lessonValidation?.isValid ? "success" : "warning"}
                />
            </div>
        );
    };

    return (
        <MainLayout>
            <Head title="Cevap Anahtarı Oluşturma" />

            <div className="container mx-auto py-6">
                <div className="flex flex-col lg:flex-row justify-between gap-4 lg:items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Cevap Anahtarı Önizleme
                        </h1>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 max-w-lg">
                            Excel'den aktarılan cevap anahtarını kontrol edip onaylayabilirsiniz. Tüm kitapçık ve dersler için cevapların eksiksiz girildiğinden emin olun.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            label="İptal"
                            icon="pi pi-times"
                            severity="secondary"
                            onClick={() => router.visit(route('admin.institutions.exams.answer-keys.create', institution.id))}
                            size="small"
                        />
                        <Button
                            label="Onayla ve Kaydet"
                            icon="pi pi-check"
                            onClick={handleConfirm}
                            loading={loading}
                            disabled={!validation.isValid}
                            size="small"
                        />
                    </div>
                </div>

                <Card className="mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Cevap Anahtarı Adı
                            </label>
                            <InputText
                                value={data.name}
                                className="w-full"
                                onChange={(e) => setData('name', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Açıklama
                            </label>
                            <InputTextarea
                                value={data.description || ''}
                                className="w-full"
                                onChange={(e) => setData('description', e.target.value)}
                                rows={1}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                inputId="active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            <label htmlFor="active" className="text-sm text-gray-700">
                                Aktif
                            </label>
                        </div>
                    </div>
                </Card>

                <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)}>
                    {bookTypes.map((bookType) => (
                        <TabPanel key={bookType} header={renderTabHeader(bookType)}>
                            <div className="grid grid-cols-1 gap-6">
                                <Accordion>
                                    {Object.entries(groupedDetails[bookType] || {}).map(([lessonName, lessonData]) => (
                                        <AccordionTab key={lessonName} header={renderLessonHeader(lessonName, bookType)}>
                                            {renderAnswerTable(lessonData, bookType, lessonName)}
                                        </AccordionTab>
                                    ))}
                                </Accordion>
                            </div>
                        </TabPanel>
                    ))}
                </TabView>
            </div>
        </MainLayout>
    );
};

export default ImportPreview; 