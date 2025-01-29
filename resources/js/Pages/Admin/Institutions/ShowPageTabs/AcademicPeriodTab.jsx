import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';

export default function AcademicPeriodTab() {
    const { academicPeriods, institution } = usePage().props;

    const dateTemplate = (date) => {
        return new Date(date).toLocaleDateString('tr-TR');
    };

    return (
        <div className="flex flex-col gap-4">
            <Message
                severity="info"
                icon="pi pi-info-circle"
                content="Akademik dönemler, eğitim planlaması ve müfredat yönetimi için kullanılır."
            />
            {!academicPeriods.length ? (
                <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-800 flex items-center gap-2 text-blue-700 dark:text-blue-200">
                    <i className="pi pi-info-circle text-lg"></i>
                    <span>Henüz akademik dönem tanımlanmamış.</span>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {academicPeriods.map(period => (
                        <Card 
                            key={period.id}
                            className={`shadow-md dark:bg-gray-800 ${!period.is_active ? 'opacity-60' : ''}`}
                        >
                            <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                    <span className={`px-3 py-1 rounded-full text-sm ${
                                        period.is_active
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                    }`}>
                                        {period.is_active ? 'Aktif' : 'Pasif'}
                                    </span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                        {dateTemplate(period.created_at)}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1 mt-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Başlangıç:</span>
                                        <span className="font-medium dark:text-gray-200">{dateTemplate(period.start_date)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Bitiş:</span>
                                        <span className="font-medium dark:text-gray-200">{dateTemplate(period.end_date)}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
            <div className="flex justify-end">
                <Link href={route('admin.institutions.academic-periods.index', institution.id)}>
                    <Button
                        label={academicPeriods.length ? "Görüntüle & Düzenle" : "Akademik Dönem Ekle"}
                        icon={academicPeriods.length ? "pi pi-arrow-right" : "pi pi-plus"}
                        size="small"
                    />
                </Link>
            </div>
        </div>
    );
} 