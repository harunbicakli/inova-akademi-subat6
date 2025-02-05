import React from 'react';
import { Head } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { useForm } from '@inertiajs/react';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputMask } from 'primereact/inputmask';

const Edit = ({ institution }) => {
    const { data, setData, put, processing, errors } = useForm({
        name: institution.name,
        email: institution.user.email,
        password: '', // Opsiyonel şifre değişikliği için
        phone: institution.phone,
        institution_code: institution.institution_code,
        address: institution.address, 
        tax_number: institution.tax_number,
        tax_office: institution.tax_office,
        website: institution.website,
        is_active: institution.is_active
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.institutions.update', institution.id));
    };

    return (
        <MainLayout>
            <Head title="Kurum Düzenle" />

            <div>
                <div className="pb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Kurum Düzenle
                    </h1>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Kurum Adı
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-building" />
                                    <InputText
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.name })}
                                    />
                                </IconField>
                                {errors.name && <div className="text-red-500 dark:text-red-400 text-sm">{errors.name}</div>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    E-posta
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-envelope" />
                                    <InputText
                                        id="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.email })}
                                    />
                                </IconField>
                                {errors.email && <div className="text-red-500 dark:text-red-400 text-sm">{errors.email}</div>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Şifre (Opsiyonel)
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-lock" />
                                    <InputText
                                        id="password"
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.password })}
                                        placeholder="Değiştirmek için yeni şifre girin"
                                    />
                                </IconField>
                                {errors.password && <div className="text-red-500 dark:text-red-400 text-sm">{errors.password}</div>}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Telefon</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-phone" />
                                    <InputMask
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        mask="0(999) 999 99 99"
                                        placeholder="0(___) ___ __ __"
                                        className={classNames('w-full', { 'p-invalid': errors.phone })}
                                    />
                                </IconField>
                                {errors.phone && (
                                    <div className="text-red-500 text-sm">{errors.phone}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="website" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Website
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-globe" />
                                    <InputText
                                        id="website"
                                        value={data.website}
                                        onChange={(e) => setData('website', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.website })}
                                    />
                                </IconField>
                                {errors.website && <div className="text-red-500 dark:text-red-400 text-sm">{errors.website}</div>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="tax_number" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Vergi Numarası
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-id-card" />
                                    <InputText
                                        id="tax_number"
                                        value={data.tax_number}
                                        onChange={(e) => setData('tax_number', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.tax_number })}
                                    />
                                </IconField>
                                {errors.tax_number && <div className="text-red-500 dark:text-red-400 text-sm">{errors.tax_number}</div>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="tax_office" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Vergi Dairesi
                                </label>
                                <IconField iconPosition="left" className="w-full">
                                    <InputIcon className="pi pi-building" />
                                    <InputText
                                        id="tax_office"
                                        value={data.tax_office}
                                        onChange={(e) => setData('tax_office', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.tax_office })}
                                    />
                                </IconField>
                                {errors.tax_office && <div className="text-red-500 dark:text-red-400 text-sm">{errors.tax_office}</div>}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Kurum Kodu</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-id-card" />
                                    <InputText
                                        type="tel"
                                        value={data.institution_code}
                                        onChange={(e) => setData('institution_code', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.institution_code })}
                                        maxLength={11}
                                        minLength={11}
                                    />
                                </IconField>
                                {errors.institution_code && (
                                    <div className="text-red-500 text-sm">{errors.institution_code}</div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Adres
                            </label>
                            <IconField iconPosition="left" className="w-full">
                                <InputIcon className="pi pi-map-marker" />
                                <InputText
                                    id="address"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    className={classNames('w-full', { 'p-invalid': errors.address })}
                                />
                            </IconField>
                            {errors.address && <div className="text-red-500 dark:text-red-400 text-sm">{errors.address}</div>}
                        </div>

                        <div className="flex items-center">
                            <Checkbox
                                inputId="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.checked)}
                            />
                            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900 dark:text-gray-200">
                                Aktif
                            </label>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button
                                type="button"
                                label="İptal"
                                icon="pi pi-times"
                                severity="secondary"
                                size="small"
                                onClick={() => window.history.back()}
                            />
                            <Button
                                type="submit"
                                label="Güncelle"
                                icon="pi pi-check"
                                size="small"
                                loading={processing}
                                loadingIcon="pi pi-spin pi-spinner"
                            />
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
};

export default Edit; 