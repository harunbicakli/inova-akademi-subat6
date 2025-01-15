import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import MainLayout from '@/Layouts/MainLayout';
import GradeSelect from '@/Components/GradeSelect';
import { Card } from 'primereact/card';

export default function Create({ lessons, lesson_id, grade }) {
    const { data, setData, post, processing, errors } = useForm({
        lesson_id: lesson_id ? Number(lesson_id) : '',
        name: '',
        code: '',
        grade: grade ? Number(grade) : '',
        is_active: true
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.topics.store'));
    };

    const handleCancel = () => {
        const params = {};
        if (lesson_id) params.lesson_id = lesson_id;
        if (grade) params.grade = grade;

        router.visit(route('admin.topics.index', params));
    };

    return ( 
        <MainLayout>
            <Head title="Yeni Konu" />

            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Yeni Konu</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Yeni bir konu eklemek için aşağıdaki formu doldurun.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="lesson_id">Ders</label>
                                <Dropdown
                                    id="lesson_id"
                                    value={data.lesson_id}
                                    options={lessons}
                                    optionLabel="name"
                                    optionValue="id"
                                    onChange={(e) => setData('lesson_id', e.value)}
                                    placeholder="Ders Seçin"
                                    className={classNames('w-full', { 'p-invalid': errors.lesson_id })}
                                />
                                {errors.lesson_id && <small className="text-red-500">{errors.lesson_id}</small>}
                            </div>

                            <GradeSelect
                                value={data.grade}
                                onChange={(e) => setData('grade', e.value)}
                                error={errors.grade}
                            />

                            <div className="flex flex-col gap-2">
                                <label htmlFor="name">Konu Adı</label>
                                <IconField>
                                    <InputIcon icon="pi pi-book" />
                                    <InputText
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.name })}
                                    />
                                </IconField>
                                {errors.name && <small className="text-red-500">{errors.name}</small>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="code">Kod</label>
                                <IconField>
                                    <InputIcon icon="pi pi-code" />
                                    <InputText
                                        id="code"
                                        value={data.code}
                                        onChange={(e) => setData('code', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.code })}
                                    />
                                </IconField>
                                {errors.code && <small className="text-red-500">{errors.code}</small>}
                            </div>
                        </div>

                        <div className="flex gap-2 items-center">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.checked)}
                            />
                            <label htmlFor="is_active" className="cursor-pointer">
                                Aktif
                            </label>
                        </div>

                        <div className="flex gap-2 justify-end pt-4 border-t">
                            <Button
                                type="button"
                                label="İptal"
                                severity="secondary"
                                size="small"
                                outlined
                                onClick={handleCancel}
                            />
                            <Button
                                type="submit"
                                label="Kaydet"
                                severity="success"
                                size="small"
                                loading={processing}
                            />
                        </div>
                    </form>
                </Card>
            </div>
        </MainLayout>
    );
} 