import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Card } from 'primereact/card';
import { InputMask } from 'primereact/inputmask';
import { Dropdown } from 'primereact/dropdown';
import GradeSelect from '@/Components/GradeSelect';

export default function Create({ institutions, availableMentorTeachers }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        institution_id: '',
        student_number: '',
        identity_number: '',
        grade: '',
        address: '',
        mentor_teacher_id: null
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.students.store'), {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    reset();
                }
            }
        });
    };

    return (
        <MainLayout>
            <Head title="Yeni Öğrenci" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Öğrenci
                    </h1>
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
                                <label className="font-medium">Kurum</label>
                                <Dropdown
                                    value={data.institution_id}
                                    options={institutions}
                                    onChange={(e) => setData('institution_id', e.value)}
                                    optionLabel="name"
                                    optionValue="id"
                                    placeholder="Kurum Seçin"
                                    className={classNames('w-full', { 'p-invalid': errors.institution_id })}
                                />
                                {errors.institution_id && (
                                    <div className="text-red-500 text-sm">{errors.institution_id}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">TC Kimlik No</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-id-card" />
                                    <InputText
                                        value={data.identity_number}
                                        onChange={(e) => setData('identity_number', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.identity_number })}
                                        maxLength={11}
                                    />
                                </IconField>
                                {errors.identity_number && (
                                    <div className="text-red-500 text-sm">{errors.identity_number}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="font-medium">Öğrenci Numarası</label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-id-card" />
                                    <InputText
                                        type="tel"
                                        value={data.student_number}
                                        onChange={(e) => setData('student_number', e.target.value)}
                                        className={classNames('w-full', { 'p-invalid': errors.student_number })}
                                        maxLength={11}
                                        minLength={11}
                                    />
                                </IconField>
                                {errors.student_number && (
                                    <div className="text-red-500 text-sm">{errors.student_number}</div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <GradeSelect
                                    value={data.grade}
                                    onChange={(e) => setData('grade', e.value)}
                                    error={errors.grade}
                                />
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

                            <div className="space-y-2">
                                <label className="font-medium">Mentör Öğretmen</label>
                                <Dropdown
                                    value={data.mentor_teacher_id}
                                    options={availableMentorTeachers}
                                    onChange={(e) => setData('mentor_teacher_id', e.value)}
                                    optionLabel="name"
                                    optionValue="id"
                                    placeholder="Mentör Öğretmen Seçin"
                                    className={classNames('w-full', { 'p-invalid': errors.mentor_teacher_id })}
                                    emptyMessage="Müsait mentör öğretmen bulunmamaktadır."
                                />
                                {errors.mentor_teacher_id && (
                                    <div className="text-red-500 text-sm">{errors.mentor_teacher_id}</div>
                                )}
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