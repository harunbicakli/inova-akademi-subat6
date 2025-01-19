import React from 'react';
import { Head, useForm } from '@inertiajs/react';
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

export default function Create({ institution, teachers }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        description: '',
        capacity: 1,
        teacher_id: null,
        is_active: true
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.classrooms.store', institution.id));
    };

    return (
        <MainLayout>
            <Head title="Yeni Sınıf" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Sınıf
                    </h1>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Sınıf Adı</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-home" />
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
                                <label className="font-medium">Sınıf Kodu</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-id-card" />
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

                            <div className="space-y-2">
                                <label className="font-medium">Kapasite</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-users" />
                                    <InputText
                                        type="number"
                                        min="1"
                                        value={data.capacity}
                                        onChange={(e) => setData('capacity', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.capacity })}
                                    />
                                </IconField>
                                {errors.capacity && (
                                    <div className="text-red-500 text-sm">{errors.capacity}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Öğretmen</label>
                                <Dropdown
                                    value={data.teacher_id}
                                    onChange={(e) => setData('teacher_id', e.value)}
                                    options={teachers}
                                    optionLabel="name"
                                    optionValue="id"
                                    placeholder="Öğretmen Seçin"
                                    className={classNames('w-full', { 'p-invalid': errors.teacher_id })}
                                    filter
                                    filterPlaceholder="Öğretmen Ara..."
                                    emptyFilterMessage="Öğretmen bulunamadı."
                                    emptyMessage="Öğretmen bulunamadı."
                                />
                                {errors.teacher_id && (
                                    <div className="text-red-500 text-sm">{errors.teacher_id}</div>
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

                            <div className="col-span-2 flex items-center">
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