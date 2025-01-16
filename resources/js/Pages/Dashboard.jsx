import MainLayout from '@/Layouts/MainLayout';
import { Head } from '@inertiajs/react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Chart } from 'primereact/chart';
import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import LessonSelect from '@/Components/LessonSelect';

export default function Dashboard() {
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});
    const [selectedLessons, setSelectedLessons] = useState(null);
    const denemeSinavlari = [
        { id: 1, ad: 'TYT Deneme 1', tarih: '2024-04-15', katilim: 450, ortalama: 65.4 },
        { id: 2, ad: 'AYT Deneme 1', tarih: '2024-04-16', katilim: 380, ortalama: 58.2 },
        { id: 3, ad: 'TYT Deneme 2', tarih: '2024-04-22', katilim: 445, ortalama: 70.1 },
        { id: 4, ad: 'AYT Deneme 2', tarih: '2024-04-23', katilim: 375, ortalama: 62.8 }
    ];

    useEffect(() => {
        const documentStyle = getComputedStyle(document.documentElement);
        const data = {
            labels: ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Türkçe', 'İngilizce'],
            datasets: [
                {
                    label: 'TYT Başarı Ortalaması',
                    backgroundColor: documentStyle.getPropertyValue('--primary-500'),
                    borderColor: documentStyle.getPropertyValue('--primary-500'),
                    data: [75, 82, 68, 90, 85, 78]
                },
                {
                    label: 'AYT Başarı Ortalaması',
                    backgroundColor: documentStyle.getPropertyValue('--pink-500'),
                    borderColor: documentStyle.getPropertyValue('--pink-500'),
                    data: [70, 78, 65, 85, 80, 75]
                }
            ]
        };

        const options = {
            maintainAspectRatio: false,
            aspectRatio: 0.8,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        font: {
                            weight: 500
                        }
                    },
                    grid: {
                        display: false,
                        drawBorder: false
                    }
                },
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        drawBorder: false
                    }
                }
            }
        };

        setChartData(data);
        setChartOptions(options);
    }, []);

    return (
        <MainLayout>
            <Head title="Kontrol Paneli" />

            {/* Üst İstatistikler */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-users text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">1,250</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Öğrenci</p>
                        </div>
                    </div>
                </Card>
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-user text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">85</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Öğretmen Sayısı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-book text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">24</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Aktif Sınıf</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-check-circle text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">%92</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Başarı Oranı</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Başarı Grafiği */}
                <div className="lg:col-span-2">
                    <Card title="TYT/AYT Başarı Ortalamaları" className="shadow-sm">
                        <div style={{ height: '400px' }}>
                            <Chart type="bar" data={chartData} options={chartOptions} />
                        </div>
                    </Card>

                    {/* Deneme Sınavları Tablosu */}
                    <Card title="Son Deneme Sınavları" className="shadow-sm mt-6">
                        <DataTable value={denemeSinavlari} stripedRows>
                            <Column field="ad" header="Sınav Adı"></Column>
                            <Column field="tarih" header="Tarih"></Column>
                            <Column field="katilim" header="Katılım"></Column>
                            <Column field="ortalama" header="Ortalama" body={(rowData) => `${rowData.ortalama}%`}></Column>
                        </DataTable>
                    </Card>
                </div>

                {/* Sağ Kolon - Yaklaşan Etkinlikler */}
                <div className="lg:col-span-1">
                    <Card title="Yaklaşan Sınavlar" className="shadow-sm">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <div className="text-center">
                                    <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">NİS</div>
                                    <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">15</div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">TYT Deneme 3</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">09:00 - Tüm Sınıflar</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <div className="text-center">
                                    <div className="text-sm font-semibold text-green-600 dark:text-green-400">NİS</div>
                                    <div className="text-2xl font-bold text-green-700 dark:text-green-300">18</div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">AYT Deneme 3</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">09:00 - Tüm Sınıflar</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <div className="text-center">
                                    <div className="text-sm font-semibold text-purple-600 dark:text-purple-400">NİS</div>
                                    <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">23</div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">TYT Mini Deneme</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">13:00 - 12. Sınıflar</p>
                                </div>
                            </div>

                            <Button 
                                label="Tüm Sınavları Görüntüle" 
                                icon="pi pi-calendar" 
                                className="w-full" 
                                size="small"
                                severity="secondary"
                            />
                        </div>
                    </Card>

                    {/* Hızlı Erişim */}
                    <Card title="Hızlı Erişim" className="shadow-sm mt-6">
                        <div className="grid grid-cols-2 gap-3">
                            <Button 
                                label="Yeni Sınav" 
                                icon="pi pi-file-edit" 
                                size="small"
                                className="p-button-outlined"
                            />
                            <Button 
                                label="Sınav Takvimi" 
                                icon="pi pi-calendar" 
                                size="small"
                                className="p-button-outlined"
                            />
                            <Button 
                                label="Sonuç Girişi" 
                                icon="pi pi-check-square" 
                                size="small"
                                className="p-button-outlined"
                            />
                            <Button 
                                label="Raporlar" 
                                icon="pi pi-chart-bar" 
                                size="small"
                                className="p-button-outlined"
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
}
