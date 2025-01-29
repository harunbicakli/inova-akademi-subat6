import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { classNames } from 'primereact/utils';
import { toast } from 'react-hot-toast';
import { Dropdown } from 'primereact/dropdown';

export default function Fmt() {
    const { institution, exam, opticalPapers } = usePage().props;
    const form = useForm({
        txt_file: null,
        optical_paper_id: null
    });
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!['.txt'].some(ext => file.name.toLowerCase().endsWith(ext))) {
                toast.error('Sadece txt dosyaları yüklenebilir!');
                return;
            }
            form.setData('txt_file', file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.data.txt_file) {
            toast.error('Lütfen bir dosya seçin!');
            return;
        }

        if (!form.data.optical_paper_id) {
            toast.error('Lütfen bir optik form seçin!');
            return;
        }

        form.post(route('admin.institutions.exams.import.txt.import.prepare', [institution.id, exam.id]), {
            forceFormData: true,
        });
    };

    return (
        <MainLayout>
            <Head title={`${exam.name} - Fmt ile Katılımcı Yükleme`} />

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Optik Form ile Katılımcı Yükleme
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {exam.name}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.institutions.exams.show', [institution.id, exam.id])}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Sol Kolon - Fmt Yükleme */}
                <div className="lg:col-span-2">
                    <Card title="Fmt Yükleme" className="shadow-sm">
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                {/* Optik Form Seçimi */}
                                <div>
                                    <label htmlFor="optical_paper" className="font-medium block mb-2">
                                        Optik Form Seçin
                                    </label>
                                    <Dropdown
                                        id="optical_paper"
                                        value={form.data.optical_paper_id}
                                        onChange={(e) => form.setData('optical_paper_id', e.value)}
                                        options={opticalPapers.map(paper => ({
                                            label: paper.name,
                                            value: paper.id,
                                            description: paper.is_public ? 'Genel Form' : 'Kuruma Özel Form'
                                        }))}
                                        placeholder="Optik Form Seçin"
                                        className="w-full"
                                        optionLabel="label"
                                        filter
                                        showClear
                                        emptyMessage="Form bulunamadı"
                                        emptyFilterMessage="Aranan kriterlere uygun form bulunamadı"
                                    />
                                </div>

                                {/* Fmt Dosya Yükleme */}
                                <div className="relative flex-1">
                                    <label htmlFor="file" className="font-medium">İçe Aktarılacak Optik Form Sonuç Dosyası Seçin</label>
                                    <input
                                        id="file"
                                        type="file"
                                        onChange={handleFileChange}
                                        accept=".txt"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className={classNames(
                                        "flex items-center justify-center w-full px-4 py-8 text-sm mt-2",
                                        "border-2 border-dashed rounded-lg",
                                        "transition-colors duration-200 ease-in-out",
                                        "dark:bg-gray-800",
                                        form.data.txt_file
                                            ? "border-green-400 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                                            : "border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-700/50"
                                    )}>
                                        <div className="flex flex-col items-center gap-2">
                                            <i className={classNames(
                                                "pi text-3xl",
                                                form.data.txt_file ? "pi-check-circle text-green-500" : "pi-upload text-gray-500"
                                            )}></i>
                                            <span className={classNames(
                                                "font-medium text-base",
                                                form.data.txt_file ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"
                                            )}>
                                                {form.data.txt_file ? form.data.txt_file.name : "Txt Dosyası Seçin veya Sürükleyin"}
                                            </span>
                                            {!form.data.txt_file && (
                                                <span className="text-sm text-gray-500">
                                                    .txt
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {form.data.txt_file && form.data.optical_paper_id && (
                                <div className="mt-4 flex justify-end">
                                    <Button
                                        type="submit"
                                        label="Yükle ve Devam Et"
                                        icon="pi pi-upload"
                                        loading={form.processing}
                                        disabled={form.processing}
                                        size="small"
                                    />
                                </div>
                            )}

                            {form.processing && (
                                <div className="mt-4">
                                    <ProgressBar mode="indeterminate" />
                                    <p className="text-sm text-center mt-2 text-gray-500">
                                        Dosya yükleniyor...
                                    </p>
                                </div>
                            )}
                        </form>
                    </Card>
                </div>

                {/* Sağ Kolon - Bilgi ve Şablon */}
                <div className="lg:col-span-1">
                    <Card title="Bilgi ve Şablon" className="shadow-sm">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    Önemli Notlar
                                </h3>
                                <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-2">
                                    <li>Sadece fmt dosyaları (.txt) kabul edilir</li>
                                    <li>Önce optik form seçimi yapılmalıdır</li>
                                    <li>Seçilen optik form ile fmt dosyası uyumlu olmalıdır</li>
                                    <li>Fmt dosyası optik form okuyucudan alınan ham veriyi içermelidir</li>
                                    <li className="font-medium text-blue-600">Önemli: Yanlış optik form seçimi hatalı sonuçlara neden olabilir</li>
                                </ul>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
}
