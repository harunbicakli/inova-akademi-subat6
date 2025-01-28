import React, { useState, useEffect } from 'react';
import { Head, Link, usePage, WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Toolbar } from 'primereact/toolbar';
import { confirmDialog } from 'primereact/confirmdialog';
import { router } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { Tooltip } from 'primereact/tooltip';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dialog } from 'primereact/dialog';
import { Checkbox } from 'primereact/checkbox';

function Show() {
    const { institution, answer_key } = usePage().props;
    const [answers, setAnswers] = useState([]);
    const [bookTypes, setBookTypes] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [showLessonsDialog, setShowLessonsDialog] = useState(false);
    const [showExportDialog, setShowExportDialog] = useState(false);
    const [includeTopics, setIncludeTopics] = useState(true);

    // Cevap anahtarı yüklendiğinde
    useEffect(() => {
        if (answer_key) {
            // Kitapçık türlerini belirle
            const types = [...new Set(answer_key.details.map(d => d.book_number))].sort();
            setBookTypes(types);

            // Cevapları düzenle
            const formattedAnswers = [];
            
            // Önce details'i sırala
            const sortedDetails = [...answer_key.details].sort((a, b) => {
                // Önce kitapçık harfine göre sırala
                return a.book_number.localeCompare(b.book_number);
            });
            
            // Cevapları formatla
            sortedDetails.forEach(detail => {
                let answer = formattedAnswers.find(a => 
                    a.question_number === detail.question_number && 
                    a.lesson_id === detail.lesson_id
                );

                if (!answer) {
                    answer = {
                        question_number: detail.question_number,
                        lesson_id: detail.lesson_id,
                        lesson_name: detail.lesson?.name || 'Bilinmeyen Ders',
                        answers: {},
                        topics: {}
                    };
                    formattedAnswers.push(answer);
                }

                answer.answers[detail.book_number] = detail.answer;
                if (detail.topic) {
                    answer.topics[detail.book_number] = {
                        id: detail.topic.id,
                        name: detail.topic.name,
                        code: detail.topic.code,
                        grade: detail.topic.grade
                    };
                }
            });

            // Son olarak formattedAnswers'ı ders ve soru numarasına göre sırala
            formattedAnswers.sort((a, b) => {
                // Önce ders adına göre sırala
                const lessonCompare = a.lesson_name.localeCompare(b.lesson_name);
                if (lessonCompare !== 0) return lessonCompare;
                
                // Aynı ders ise soru numarasına göre sırala
                return a.question_number - b.question_number;
            });

            setAnswers(formattedAnswers);
        }
    }, [answer_key]);

    // Dialog açıldığında state'i sıfırla
    useEffect(() => {
        if (!showExportDialog) {
            setIncludeTopics(true);
        }
    }, [showExportDialog]);

    // Ders listesi dialog'u
    const LessonsDialog = () => {
        const uniqueLessons = [...new Set(answers.map(a => a.lesson_id))].map(lessonId => {
            const answer = answers.find(a => a.lesson_id === lessonId);
            return {
                id: lessonId,
                name: answer.lesson_name,
                questionCount: answers.filter(a => a.lesson_id === lessonId).length
            };
        });

        return (
            <Dialog 
                header="Ders Listesi" 
                visible={showLessonsDialog} 
                onHide={() => setShowLessonsDialog(false)}
                style={{ width: '50vw' }}
                breakpoints={{ '960px': '75vw', '641px': '100vw' }}
            >
                <div className="flex flex-col gap-4">
                    {uniqueLessons.map(lesson => (
                        <div key={lesson.id} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="flex flex-col">
                                <span className="text-lg font-semibold">{lesson.name}</span>
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {lesson.questionCount} Soru
                                </span>
                            </div>
                            <Link
                                href={route('admin.institutions.exams.answer-keys.lesson.answers', [
                                    institution.id,
                                    answer_key.id,
                                    lesson.id
                                ])}
                            >
                                <Button
                                    label="Konuları Düzenle"
                                    icon="pi pi-pencil"
                                    size="small"
                                    severity="warning"
                                />
                            </Link>
                        </div>
                    ))}
                </div>
            </Dialog>
        );
    };

    const handleDelete = () => {
        confirmDialog({
            message: 'Bu cevap anahtarını silmek istediğinize emin misiniz?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                router.delete(route('admin.institutions.exams.answer-keys.destroy', [institution.id, answer_key.id]), {
                    preserveScroll: true
                });
            }
        });
    };

    const answerTemplate = (rowData, type) => {
        const answer = rowData.answers[type];
        
        return (
            <div className="flex items-center justify-center">
                <Tag 
                    value={answer || '-'} 
                    severity={answer ? 'success' : 'danger'}
                />
            </div>
        );
    };

    const topicTemplate = (rowData, type) => {
        const topic = rowData.topics[type];
        if (!topic) return '-';
        return (
            <div className="flex items-center gap-2">
                <span className="text-sm">{topic.name}</span>
                <i 
                    className="pi pi-info-circle cursor-help text-primary-500 tooltip-target"
                    data-pr-tooltip={`Kod: ${topic.code}, Sınıf: ${topic.grade}`}
                    data-pr-position="top"
                />
            </div>
        );
    };

    // Cevap tablosu için sütun başlıkları
    const getColumns = (bookType) => [
        { 
            field: 'lesson_name', 
            header: 'Ders',
            sortable: true,
            filter: true,
            filterPlaceholder: 'Ders ara',
            filterMatchMode: 'contains'
        },
        { 
            field: 'question_number', 
            header: 'Soru No',
            sortable: true,
            bodyClassName: 'text-center',
            headerClassName: 'text-center',
            filter: true,
            filterPlaceholder: 'Soru No ara',
            filterMatchMode: 'equals'
        },
        {
            field: `answers.${bookType}`,
            header: 'Cevap',
            body: (rowData) => answerTemplate(rowData, bookType),
            bodyClassName: 'text-center',
            headerClassName: 'text-center',
            style: { width: '100px' }
        },
        {
            field: `topics.${bookType}.name`,
            header: 'Konu',
            body: (rowData) => topicTemplate(rowData, bookType),
            sortable: true,
            filter: true,
            filterPlaceholder: 'Konu ara',
            filterMatchMode: 'contains',
            filterValue:""
        }
    ];

    const handleExport = () => {
        window.open(route('admin.institutions.exams.answer-keys.export', [
            institution.id,
            answer_key.id,
            { include_topics: includeTopics }
        ]), '_blank');
        setShowExportDialog(false);
    };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {answer_key.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Cevap anahtarı detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.exams.answer-keys.edit', [institution.id, answer_key.id])}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.institutions.exams.answer-keys.index', institution.id)}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            {/* İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-book text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {answer_key.schema.details.length}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Ders Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-list text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {bookTypes.length}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kitapçık Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-check-circle text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {answers.length}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Soru</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {new Date(answer_key.created_at).toLocaleDateString('tr-TR')}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt Tarihi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Genel Bilgiler */}
                <div className="lg:col-span-2">
                    <Card title="Genel Bilgiler" className="shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ad</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{answer_key.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Açıklama</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{answer_key.description || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Şema Adı</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{answer_key.schema.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                <div className="mt-1">
                                    <Tag 
                                        value={answer_key.is_active ? 'Aktif' : 'Pasif'} 
                                        severity={answer_key.is_active ? 'success' : 'danger'} 
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title="Cevaplar" className="shadow-sm mt-6">
                        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                            {bookTypes.map((type, index) => (
                                <TabPanel key={type} header={`${type} Kitapçığı`}>
                                    <Tooltip target=".tooltip-target" />
                                    <DataTable
                                        value={answers}
                                        scrollable
                                        scrollHeight="400px"
                                        className="rounded-lg overflow-hidden"
                                        sortField="lesson_name"
                                        sortOrder={1}
                                        paginator
                                        filterDisplay="row"
                                        rows={10}
                                        sortMode="multiple"
                                        removableSort
                                        rowsPerPageOptions={[10, 20, 50]}
                                        emptyMessage="Cevap bulunamadı."
                                        currentPageReportTemplate="Toplam {totalRecords} cevaptan {first} - {last} arası gösteriliyor"
                                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                                    >
                                        {getColumns(type).map((col, i) => (
                                            <Column 
                                                key={i} 
                                                {...col}
                                            />
                                        ))}
                                    </DataTable>
                                </TabPanel>
                            ))}
                        </TabView>
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            <Button 
                                label="Konuları Düzenle" 
                                icon="pi pi-pencil" 
                                className="p-button-outlined w-full"
                                size="small"
                                severity="info"
                                onClick={() => setShowLessonsDialog(true)}
                            />
                            <Link href={route('admin.institutions.exams.answer-keys.edit', [institution.id, answer_key.id])}>
                                <Button 
                                    label="Düzenle" 
                                    icon="pi pi-pencil" 
                                    className="p-button-outlined w-full"
                                    size="small"
                                    severity="warning"
                                />
                            </Link>
                            <Button 
                                label="Sil" 
                                icon="pi pi-trash" 
                                className="p-button-outlined w-full"
                                size="small"
                                severity="danger"
                                onClick={handleDelete}
                            />
                            <Button 
                                label="Excel'e Aktar" 
                                icon="pi pi-file-excel" 
                                className="p-button-outlined w-full"
                                size="small"
                                onClick={() => setShowExportDialog(true)}
                            />
                        </div>
                    </Card>

                    <Card title="Dersler" className="shadow-sm mt-6">
                        <DataTable
                            value={answer_key.schema.details}
                            className="rounded-lg overflow-hidden"
                            scrollable
                            scrollHeight="200px"
                        >
                            <Column field="lesson.name" header="Ders" />
                            <Column 
                                field="question_count" 
                                header="Soru Sayısı"
                                headerClassName="text-center"
                                bodyClassName="text-center" 
                            />
                        </DataTable>
                    </Card>
                </div>
            </div>

            {/* Dialoglar */}
            <LessonsDialog />
            <Dialog
                header="Excel'e Aktar"
                visible={showExportDialog}
                onHide={() => setShowExportDialog(false)}
                style={{ width: '30vw' }}
                breakpoints={{ '960px': '75vw', '641px': '100vw' }}
                footer={
                    <div className="flex justify-end gap-2">
                        <Button
                            label="İptal"
                            icon="pi pi-times"
                            onClick={() => setShowExportDialog(false)}
                            severity="secondary"
                            size="small"
                        />
                        <Button
                            label="İndir"
                            icon="pi pi-download"
                            onClick={handleExport}
                            size="small"
                        />
                    </div>
                }
            >
                <div className="flex items-center gap-2">
                    <Checkbox
                        inputId="include-topics"
                        checked={includeTopics}
                        onChange={(e) => setIncludeTopics(e.checked)}
                    />
                    <label htmlFor="include-topics" className="cursor-pointer">
                        Konuları dahil et
                    </label>
                </div>
            </Dialog>
        </>
    );
}

export default function Wrapper() {
    return (
        <MainLayout>
            <Head title="Cevap Anahtarı Detayları" />

            <div className="flex flex-col gap-6">
                <WhenVisible
                    data="answer_key"
                    fallback={<LoadingSpinner />}
                >
                    <Show />
                </WhenVisible>
            </div>
        </MainLayout>
    );
}