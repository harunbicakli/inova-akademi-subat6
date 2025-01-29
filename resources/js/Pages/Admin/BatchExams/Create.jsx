import React from 'react';
import { Head, useForm, WhenVisible } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { Calendar } from 'primereact/calendar';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { router } from '@inertiajs/react';

export default function Create({ institutions, answer_keys, schemas }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        answer_key_id: '',
        exam_schema_id: '',
        exam_date: null,
        institutions: [],
        is_active: true
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.batch-exams.store'),{
            preserveState:true,
            preserveScroll:true,
            onSuccess:({props}) => {
                router.reload({
                    only:['institutions', 'answer_keys', 'schemas']
                });
            }
        });
    };

    return (
        <MainLayout>
            <Head title="Yeni Toplu Sınav" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Toplu Sınav
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        Birden fazla kuruma aynı anda sınav atamak için bu formu kullanabilirsiniz.
                    </p>
                </div>

                <WhenVisible
                    data={['institutions', 'answer_keys', 'schemas']}
                    fallback={<LoadingSpinner />}
                >
                    <Card>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="font-medium">Sınav Adı</label>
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
                                    <label className="font-medium">Sınav Şeması</label>
                                    <Dropdown
                                        value={data.exam_schema_id}
                                        onChange={(e) => setData('exam_schema_id', e.value)}
                                        options={schemas}
                                        optionLabel="name"
                                        optionValue="id"
                                        placeholder="Sınav Şeması Seçin"
                                        className={classNames('w-full', { 'p-invalid': errors.exam_schema_id })}
                                    />
                                    {errors.exam_schema_id && (
                                        <div className="text-red-500 text-sm">{errors.exam_schema_id}</div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="font-medium">Cevap Anahtarı</label>
                                    <Dropdown
                                        value={data.answer_key_id}
                                        onChange={(e) => setData('answer_key_id', e.value)}
                                        options={answer_keys}
                                        optionLabel="name"
                                        optionValue="id"
                                        placeholder="Cevap Anahtarı Seçin"
                                        className={classNames('w-full', { 'p-invalid': errors.answer_key_id })}
                                    />
                                    {errors.answer_key_id && (
                                        <div className="text-red-500 text-sm">{errors.answer_key_id}</div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="font-medium">Sınav Tarihi</label>
                                    <Calendar
                                        value={data.exam_date}
                                        onChange={(e) => setData('exam_date', e.value)}
                                        showIcon
                                        showTime
                                        hourFormat="24"
                                        dateFormat="dd/mm/yy"
                                        className={classNames('w-full', { 'p-invalid': errors.exam_date })}
                                    />
                                    {errors.exam_date && (
                                        <div className="text-red-500 text-sm">{errors.exam_date}</div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="font-medium">Kurumlar</label>
                                    <MultiSelect
                                        value={data.institutions}
                                        onChange={(e) => setData('institutions', e.value)}
                                        options={institutions}
                                        optionLabel="name"
                                        display="chip"
                                        filter
                                        placeholder="Kurum Seçin"
                                        emptyMessage="Kurum bulunamadı"
                                        emptyFilterMessage="Kriterlere uygun kurum bulunamadı"
                                        className={classNames('w-full', { 'p-invalid': errors.institutions })}
                                    />
                                    {errors.institutions && (
                                        <div className="text-red-500 text-sm">{errors.institutions}</div>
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