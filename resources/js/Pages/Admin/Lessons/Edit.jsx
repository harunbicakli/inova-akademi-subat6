import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import GradeSelect from '@/Components/GradeSelect';

export default function Edit({ lesson }) {
    const { data, setData, put, processing, errors } = useForm({
        name: lesson.name,
        code: lesson.code,
        grade: lesson.grade,
        is_active: lesson.is_active
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.lessons.update', lesson.id));
    };

    return (
        <MainLayout>
            <Head title="Ders Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Ders Düzenle
                    </h1>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Ders Adı</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-book" />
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
                                <label className="font-medium">Ders Kodu</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-hashtag" />
                                    <InputText
                                        value={data.code}
                                        onChange={(e) => setData('code', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.code })}
                                    />
                                </IconField>
                                {errors.code && (
                                    <div className="text-red-500 text-sm">{errors.code}</div>
                                )}
                            </div>

                            <GradeSelect
                                value={data.grade}
                                onChange={(e) => setData('grade', e.value)}
                                error={errors.grade}
                                multiple={true}
                            />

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
                                label="Güncelle"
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