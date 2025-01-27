import React, { useRef } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';

export default function Create({ institution }) {
    const fileInputRef = useRef();
    const { data, setData, post, processing, errors, progress } = useForm({
        name: '',
        fmt_file: null,
        is_public: false
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.optical-papers.prepare-store',institution.id), {
            onError: () => {
                fileInputRef.current.value = '';
                setData('fmt_file', null);
            },
            preserveScroll: true,
            forceFormData: true
        });
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.name.toLowerCase().endsWith('.fmt')) {
                setData('fmt_file', file);
            } else {
                e.target.value = '';
                setData('fmt_file', null);
            }
        }
    };

    const handleFileButtonClick = () => {
        fileInputRef.current.click();
    };

    return (
        <MainLayout>
            <Head title="Yeni Optik Form" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Optik Form
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Optik form bilgilerini girin ve FMT dosyasını yükleyin.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Form Adı</label>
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
                                <label className="font-medium">FMT Dosyası</label>
                                <div className="flex flex-col gap-2">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        accept=".fmt"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                    <Button
                                        type="button"
                                        icon="pi pi-upload"
                                        onClick={handleFileButtonClick}
                                        className={classNames('w-full justify-start', { 'p-invalid': errors.fmt_file })}
                                        severity="secondary"
                                        size="small"
                                        label={data.fmt_file ? data.fmt_file.name : 'FMT Dosyası Seç'}
                                    />
                                    {data.fmt_file && (
                                        <div className="text-sm text-gray-600">
                                            Seçilen dosya: {data.fmt_file.name}
                                        </div>
                                    )}
                                    {progress && (
                                        <div className="w-full">
                                            <ProgressBar 
                                                value={progress.percentage} 
                                                color="var(--primary-color)"
                                                style={{ height: '6px' }}
                                            />
                                            <div className="text-xs text-center mt-1 text-gray-600">
                                                {progress.percentage}%
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {errors.fmt_file && (
                                    <div className="text-red-500 text-sm">{errors.fmt_file}</div>
                                )}
                            </div>
                            <div className="col-span-2 flex flex-wrap gap-6">
                                <div className="flex items-center">
                                    <Checkbox
                                        checked={data.is_public}
                                        onChange={(e) => setData('is_public', e.checked)}
                                        inputId='is_public'
                                    />
                                    <label htmlFor="is_public" className="ml-2 font-medium">
                                        Herkese Açık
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
                                onClick={() => router.visit(route('admin.institutions.optical-papers.index', institution.id))}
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