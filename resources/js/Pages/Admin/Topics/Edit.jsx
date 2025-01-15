import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import MainLayout from '@/Layouts/MainLayout';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Dropdown } from 'primereact/dropdown';
import GradeSelect from '@/Components/GradeSelect';
import { Card } from 'primereact/card';
export default function Edit({ topic, lessons }) {
    const { data, setData, put, processing, errors } = useForm({
        lesson_id: topic.lesson_id,
        name: topic.name,
        code: topic.code,
        grade: topic.grade,
        order: topic.order,
        is_active: topic.is_active
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.topics.update', topic.id), {
            preserveState: true,
            onSuccess: () => {
                router.visit(route('admin.topics.index', {
                    lesson_id: data.lesson_id,
                    grade: data.grade
                }));
            }
        });
    };

    const handleCancel = () => {
        router.visit(route('admin.topics.index', {
            lesson_id: data.lesson_id,
            grade: data.grade
        }));
    };

    return (
        <MainLayout>
            <Head title="Konu Düzenle" />

            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Konu Düzenle</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Konu bilgilerini düzenleyebilirsiniz. Tüm alanları doğru şekilde doldurduğunuzdan emin olun.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-4">
                                <div>
                                    <label htmlFor="lesson_id" className="block mb-1">Ders</label>
                                    <Dropdown
                                        id="lesson_id"
                                        value={data.lesson_id}
                                        options={lessons}
                                        optionLabel="name"
                                        optionValue="id"
                                        onChange={(e) => setData('lesson_id', e.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.lesson_id })}
                                        placeholder="Ders Seçin"
                                    />
                                    {errors.lesson_id && <small className="text-red-500">{errors.lesson_id}</small>}
                                </div>

                                <GradeSelect
                                value={data.grade}
                                onChange={(e) => setData('grade', e.value)}
                                error={errors.grade}
                            />
                            </div>

                            <div className="flex flex-col gap-4">
                                <div>
                                    <label htmlFor="name" className="block mb-1">Konu Adı</label>
                                    <IconField className={classNames('w-full', { 'p-invalid': errors.name })}>
                                        <InputIcon icon="pi pi-book" />
                                        <InputText
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full"
                                        />
                                    </IconField>
                                    {errors.name && <small className="text-red-500">{errors.name}</small>}
                                </div>

                                <div>
                                    <label htmlFor="code" className="block mb-1">Kod</label>
                                    <IconField className={classNames('w-full', { 'p-invalid': errors.code })}>
                                        <InputIcon icon="pi pi-code" />
                                        <InputText
                                            id="code"
                                            value={data.code}
                                            onChange={(e) => setData('code', e.target.value)}
                                            className="w-full"
                                        />
                                    </IconField>
                                    {errors.code && <small className="text-red-500">{errors.code}</small>}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.checked)}
                                />
                                <label htmlFor="is_active" className="cursor-pointer select-none">
                                    Aktif
                                </label>
                            </div>
                            {errors.is_active && <small className="text-red-500">{errors.is_active}</small>}
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t">
                            <Button
                                type="button"
                                label="İptal"
                                icon="pi pi-times"
                                severity="secondary"
                                size="small"
                                outlined
                                onClick={handleCancel}
                            />
                            <Button
                                type="submit"
                                label="Kaydet"
                                icon="pi pi-check"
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