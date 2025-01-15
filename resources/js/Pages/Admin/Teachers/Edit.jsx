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
import { InputMask } from 'primereact/inputmask';

export default function Edit({ teacher }) {
    const { data, setData, put, processing, errors } = useForm({
        name: teacher.name,
        email: teacher.email,
        password: '',
        phone: teacher.phone,
        address: teacher.address,
        is_mentor: teacher.is_mentor,
        capacity: teacher.capacity,
        branch: teacher.branch,
        is_active: teacher.is_active
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.teachers.update', teacher.id));
    };

    return (
        <MainLayout>
            <Head title="Öğretmen Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Öğretmen Düzenle
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Öğretmen bilgilerini düzenleyin.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-medium">Ad Soyad</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-user" />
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
                                <label className="font-medium">E-posta</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-envelope" />
                                    <InputText
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.email })}
                                    />
                                </IconField>
                                {errors.email && (
                                    <div className="text-red-500 text-sm">{errors.email}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Şifre</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-lock" />
                                    <InputText
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.password })}
                                    />
                                </IconField>
                                <div className="text-xs text-gray-500">Değiştirmek istemiyorsanız boş bırakın</div>
                                {errors.password && (
                                    <div className="text-red-500 text-sm">{errors.password}</div>
                                )}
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
                                <label className="font-medium">Alan/Dal</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-book" />
                                    <InputText
                                        value={data.branch}
                                        onChange={(e) => setData('branch', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.branch })}
                                    />
                                </IconField>
                                {errors.branch && (
                                    <div className="text-red-500 text-sm">{errors.branch}</div>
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

                            <div className="col-span-2 space-y-2">
                                <label className="font-medium">Adres</label>
                                <InputTextarea
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    className={classNames('w-full', { 'p-invalid': errors.address })}
                                    rows={3}
                                />
                                {errors.address && (
                                    <div className="text-red-500 text-sm">{errors.address}</div>
                                )}
                            </div>

                            <div className="col-span-2 flex flex-wrap gap-6">
                                <div className="flex items-center">
                                    <Checkbox
                                        checked={data.is_mentor}
                                        onChange={(e) => setData('is_mentor', e.checked)}
                                        id="is_mentor"
                                    />
                                    <label htmlFor="is_mentor" className="ml-2 font-medium">
                                        Mentör Öğretmen
                                    </label>
                                </div>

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
            </div>
        </MainLayout>
    );
} 