import { Head, useForm } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Checkbox } from 'primereact/checkbox';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import MainLayout from '@/Layouts/MainLayout';
import { classNames } from 'primereact/utils';

export default function Edit({ institution, classroom, teachers }) {
    const { data, setData, put, processing, errors } = useForm({
        name: classroom.name,
        code: classroom.code || '',
        description: classroom.description || '',
        capacity: classroom.capacity,
        teacher_id: classroom.teacher_id,
        is_active: classroom.is_active
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.institutions.classrooms.update', [institution.id, classroom.id]));
    };

    return (
        <MainLayout>
            <Head title="Sınıf Düzenle" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Sınıf Düzenle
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
                                    <InputIcon className="pi pi-tag" />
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
                                        type="tel"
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

                            <div className="col-span-2">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.checked)}
                                    />
                                    <label>Aktif</label>
                                </div>
                                {errors.is_active && (
                                    <div className="text-red-500 text-sm">{errors.is_active}</div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                label="İptal"
                                severity="secondary"
                                outlined
                                size="small"
                                type="button"
                                onClick={() => window.history.back()}
                            />
                            <Button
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