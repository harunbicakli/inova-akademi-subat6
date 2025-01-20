import { Head, useForm, usePage } from '@inertiajs/react';
import { WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { classNames } from 'primereact/utils';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useMemo } from 'react';
const AcademicPeriodDropdown = ({ form }) => {
    let { data, setData, errors } = form;
    let { academicPeriods } = usePage().props;
    const periods = useMemo(() => {
        return academicPeriods.map(period => ({
            id: period.id,
            name: new Date(period.start_date).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' }) + ' - ' + new Date(period.end_date).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })
        }));
    }, [academicPeriods]);
    return <div className="space-y-2">
            <label className="font-medium">Akademik Dönem</label>
            <IconField iconPosition="left">
                <InputIcon className="pi pi-calendar" />
                <Dropdown
                    value={data.academic_period_id}
                    onChange={(e) => setData('academic_period_id', e.value)}
                    options={periods}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="Akademik dönem seçin"
                    className={classNames('w-full', { 'p-invalid': errors.academic_period_id })}
                    filter
                    filterPlaceholder="Dönem Ara..."
                    emptyFilterMessage="Dönem bulunamadı."
                    emptyMessage="Dönem bulunamadı."
                />
            </IconField>
            {errors.academic_period_id && (
                <div className="text-red-500 text-sm">{errors.academic_period_id}</div>
            )}
        </div>
}
export default function Create({ institution, classroom }) {
    const form = useForm({
        academic_period_id: '',
    });
    let { data, setData, post, processing, errors } = form;
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.institutions.classrooms.schedules.store', {
            institution: institution.id,
            classroom: classroom.id
        }));
    };

    return (
        <MainLayout>
            <Head title="Yeni Ders Programı" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Yeni Ders Programı
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                        {classroom.name} sınıfı için yeni bir ders programı oluşturun.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <WhenVisible
                            data="academicPeriods"
                            fallback={<LoadingSpinner />}
                        >
                            <AcademicPeriodDropdown form={form} />
                        </WhenVisible>

                        <div className="flex justify-end gap-2">
                            <Button
                                label="İptal"
                                icon="pi pi-times"
                                severity="secondary"
                                outlined
                                size="small"
                                type="button"
                                onClick={() => window.history.back()}
                            />
                            <Button
                                label="Kaydet"
                                icon="pi pi-check"
                                severity="success"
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