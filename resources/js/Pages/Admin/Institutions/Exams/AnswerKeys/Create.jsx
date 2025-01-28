import React, { useState, useEffect, useMemo } from 'react';
import { Head, useForm, WhenVisible, Link } from '@inertiajs/react';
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
import { FileUpload } from 'primereact/fileupload';
import axios from 'axios';
import { TabView, TabPanel } from 'primereact/tabview';
import { Message } from 'primereact/message';
import { BlockUI } from 'primereact/blockui';
import { Accordion, AccordionTab } from 'primereact/accordion';
const BOOK_TYPES = [
    { label: 'A Kitapçığı', value: 'A' },
    { label: 'B Kitapçığı', value: 'B' },
    { label: 'C Kitapçığı', value: 'C' },
    { label: 'D Kitapçığı', value: 'D' },
    { label: 'E Kitapçığı', value: 'E' },
    { label: 'F Kitapçığı', value: 'F' },
    { label: 'G Kitapçığı', value: 'G' },
    { label: 'H Kitapçığı', value: 'H' },
    { label: 'I Kitapçığı', value: 'I' },
    { label: 'J Kitapçığı', value: 'J' },
];

export default function Create({ exam_schemas, institution }) {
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

    // Excel import için ayrı form
    const importForm = useForm({
        file: null,
        exam_schema_id: '',
        name: '',
        description: '',
        is_active: true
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
            }, { ...answer.answers })
        }));
        setAnswers(newAnswers);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (data.book_types.length === 0) {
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
        post(route('admin.institutions.exams.answer-keys.store', institution.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                router.reload({
                    only: ['exam_schemas']
                });
            }
        });
    };

    // Excel şablon indirme
    const handleDownloadTemplate = () => {
        if (!data.exam_schema_id || data.book_types.length === 0) {
            toast.error('Lütfen sınav şeması ve kitapçık türlerini seçin.');
            return;
        }

        axios.post(
            route('admin.institutions.exams.answer-keys.download-template', institution.id),
            {
                exam_schema_id: data.exam_schema_id,
                book_types: data.book_types
            },
            { responseType: 'blob' }
        ).then((response) => {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Cevap Anahtarı Şablonu.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        }).catch((error) => {
            toast.error('Şablon indirme işlemi başarısız oldu!');
        });
    };

    // Excel import
    const handleFileChange = (e) => {
        if (e.target.files?.length) {
            importForm.setData('file', e.target.files[0]);
        }
    };

    // Form verilerini senkronize et
    useEffect(() => {
        importForm.setData({
            exam_schema_id: data.exam_schema_id,
            name: data.name,
            description: data.description,
            is_active: data.is_active
        });
    }, [data.exam_schema_id, data.name, data.description, data.is_active]);

    // Excel import submit
    const handleImportSubmit = (e) => {
        e.preventDefault();
        if (!data.exam_schema_id) {
            toast.error('Lütfen sınav şeması seçin.');
            return;
        }

        if (!importForm.data.file) {
            toast.error('Lütfen bir dosya seçin.');
            return;
        }

        importForm.post(route('admin.institutions.exams.answer-keys.preview-import', institution.id), {
            forceFormData: true,
            preserveScroll: true,
            onError: (errors) => {
                toast.error('Bir hata oluştu: ' + Object.values(errors).join('\n'));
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
    const blocked = useMemo(() => {
        // name and exam_schema_id must be filled
        return !data.name || !data.exam_schema_id;
    }, [data]);
    return (
        <MainLayout>
            <Head title="Yeni Cevap Anahtarı" />

            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Yeni Cevap Anahtarı
                        </h1>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 max-w-lg">
                            Cevap anahtarını oluşturmak için gerekli bilgileri giriniz.
                        </p>
                    </div>
                    <div className="flex justify-end gap-3">
                        <Link href={route('admin.institutions.exams.answer-keys.index', institution.id)}>
                            <Button
                                label="Geri Dön"
                                icon="pi pi-arrow-left"
                                severity="secondary"
                                size="small"
                                type="button"
                            />
                        </Link>
                    </div>
                </div>
                <Card>
                    <form className="flex flex-col gap-6">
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
                    </form>
                </Card>
                <Card>
                    <BlockUI blocked={blocked} template={<i className="pi pi-lock" style={{ fontSize: '3rem' }}></i>}>
                        <TabView>
                            <TabPanel header="Manuel Cevap Girişi">
                                <div className="space-y-2 mb-4">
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
                                {selectedSchema && data.book_types.length > 0 && (
                                    <div className="mb-4">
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
                                <form onSubmit={handleSubmit}>
                                    <div className="flex justify-end gap-3">
                                        <Link href={route('admin.institutions.exams.answer-keys.index', institution.id)}>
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
                                            icon="pi pi-check"
                                            size="small"
                                            loading={processing}
                                            type="submit"
                                        />
                                    </div>
                                </form>
                            </TabPanel>
                            <TabPanel header="Excel">
                                <div className="flex flex-col gap-4">
                                    {!importForm.data.exam_schema_id && <Message severity="warn" icon="pi pi-info-circle" className='justify-start' text="Excel ile cevap anahtarı ve örnek şablon oluşturmak için önce sınav şeması seçiniz." />}
                                    {!importForm.data.name && <Message severity="warn" icon="pi pi-info-circle" className='justify-start' text="Cevap anahtarı adı boş bırakılamaz." />}
                                    <div className="flex flex-col gap-2">
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            1. Önce sınav şeması ve kitapçık türlerini seçin<br />
                                            2. Örnek şablonu indirin<br />
                                            3. Şablonu doldurun<br />
                                            4. Doldurduğunuz dosyayı yükleyin
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-4">
                                        <Accordion>
                                            <AccordionTab header="Örnek Şablon">
                                                <div className="space-y-2">
                                                    <label className="font-medium">Kitapçık Türleri {!importForm.data.book_types?.length ? "(Örnek Şablon İçin Seçim Zorunludur)" : ""} </label>
                                                    <div className="flex items-center gap-2">
                                                        <MultiSelect
                                                            value={importForm.data.book_types}
                                                            onChange={(e) => importForm.setData('book_types', e.value)}
                                                            options={BOOK_TYPES}
                                                            placeholder="Kitapçık türlerini seçin"
                                                            className={classNames('flex-1', { 'p-invalid': errors.book_types })}
                                                        />
                                                        <Button
                                                            icon="pi pi-download"
                                                            onClick={handleDownloadTemplate}
                                                            size="small"
                                                            severity="success"
                                                            type="button"
                                                            tooltip="Örnek Şablon İndir"
                                                            tooltipOptions={{ position: 'top' }}
                                                            disabled={!data.exam_schema_id || !importForm.data.book_types?.length}
                                                        />
                                                    </div>

                                                </div>
                                            </AccordionTab>
                                            <AccordionTab header="İçe Aktar">
                                                <div className="relative flex-1">
                                                    <label htmlFor="file" className="font-medium ">İçe Aktarılacak Excel Dosyası Seçin</label>
                                                    <input
                                                        id="file"
                                                        type="file"
                                                        onChange={handleFileChange}
                                                        accept=".xlsx,.xls"
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    />
                                                    <div className={classNames(
                                                        "flex items-center justify-center w-full px-4 py-3 text-sm mt-2",
                                                        "border-2 border-dashed rounded-lg",
                                                        "transition-colors duration-200 ease-in-out",
                                                        "dark:bg-gray-800",
                                                        importForm.data.file
                                                            ? "border-green-400 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                                                            : "border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-700/50"
                                                    )}>
                                                        <div className="flex items-center gap-2">
                                                            <i className={classNames(
                                                                "pi text-xl",
                                                                importForm.data.file ? "pi-check-circle text-green-500" : "pi-upload text-gray-500"
                                                            )}></i>
                                                            <span className={classNames(
                                                                "font-medium",
                                                                importForm.data.file ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"
                                                            )}>
                                                                {importForm.data.file ? importForm.data.file.name : "Excel Dosyası Seçin veya Sürükleyin"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex justify-end gap-3 mt-4">

                                                    <Button
                                                        label="İçe Aktar"
                                                        icon="pi pi-check"
                                                        size="small"
                                                        loading={importForm.processing}
                                                        onClick={handleImportSubmit}
                                                        type="button"
                                                        disabled={!importForm.data.file || !importForm.data.exam_schema_id || !importForm.data.name}
                                                    />
                                                </div>
                                            </AccordionTab>
                                        </Accordion>

                                        <div className="flex justify-end gap-3 mt-4">
                                            <Link href={route('admin.institutions.exams.answer-keys.index', institution.id)}>
                                                <Button
                                                    label="İptal"
                                                    icon="pi pi-times"
                                                    severity="secondary"
                                                    size="small"
                                                    type="button"
                                                />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </TabPanel>
                        </TabView>
                    </BlockUI>
                </Card>
            </div>
        </MainLayout>
    );
} 