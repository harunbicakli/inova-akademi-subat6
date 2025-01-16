import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Chart } from 'primereact/chart';

export default function Show({ student }) {
    // Sınav Performans Grafiği için örnek veri
    const examChartData = {
        labels: ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Türkçe'],
        datasets: [
            {
                label: 'Son Sınav Sonuçları',
                data: [85, 70, 90, 75, 95],
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 2,
                tension: 0.4
            }
        ]
    };

    // Devam Durumu Grafiği için örnek veri
    const attendanceChartData = {
        labels: ['Katılım', 'Devamsızlık'],
        datasets: [
            {
                data: [85, 15],
                backgroundColor: ['#36A2EB', '#FF6384'],
                hoverBackgroundColor: ['#36A2EB', '#FF6384']
            }
        ]
    };

    // Aylık İlerleme Grafiği için örnek veri
    const progressChartData = {
        labels: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs'],
        datasets: [
            {
                label: 'Başarı Yüzdesi',
                data: [65, 70, 75, 80, 85],
                fill: true,
                borderColor: '#4BC0C0',
                tension: 0.4,
                backgroundColor: 'rgba(75, 192, 192, 0.2)'
            }
        ]
    };

    const chartOptions = {
        plugins: {
            legend: {
                labels: {
                    color: '#495057'
                }
            }
        },
        scales: {
            r: {
                grid: {
                    color: '#ebedef'
                }
            },
            x: {
                ticks: {
                    color: '#495057'
                },
                grid: {
                    color: '#ebedef'
                }
            },
            y: {
                ticks: {
                    color: '#495057'
                },
                grid: {
                    color: '#ebedef'
                }
            }
        }
    };

    return (
        <MainLayout>
            <Head title={`${student.name} - Öğrenci Detay`} />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {student.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Öğrenci detay bilgileri
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href={route('admin.students.edit', student.id)}>
                        <Button
                            label="Düzenle"
                            icon="pi pi-pencil"
                            size="small"
                            severity="warning"
                        />
                    </Link>
                    <Link href={route('admin.students.index')}>
                        <Button
                            label="Geri Dön"
                            icon="pi pi-arrow-left"
                            size="small"
                            severity="secondary"
                        />
                    </Link>
                </div>
            </div>

            {/* İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <i className="pi pi-book text-blue-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">8</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Ders</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <i className="pi pi-chart-line text-green-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">85%</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Başarı Oranı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <i className="pi pi-clock text-yellow-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">95%</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Devam Oranı</p>
                        </div>
                    </div>
                </Card>

                <Card className="shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <i className="pi pi-calendar text-purple-600 text-2xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{student.grade}. Sınıf</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Sınıf Seviyesi</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Ana İçerik */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon - Kişisel Bilgiler ve Grafikler */}
                <div className="lg:col-span-2">
                    <Card title="Kişisel Bilgiler" className="shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ad Soyad</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{student.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">E-posta</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{student.email}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Telefon</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{student.phone}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">TC Kimlik No</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{student.identity_number}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                <div className="mt-1">
                                    <Tag 
                                        value={student.is_active ? 'Aktif' : 'Pasif'} 
                                        severity={student.is_active ? 'success' : 'danger'}
                                    />
                                </div>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Adres</p>
                                <p className="mt-1 text-base text-gray-900 dark:text-white">{student.address}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kurum</p>
                                <div className="mt-2 flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <i className="pi pi-building text-blue-600 dark:text-blue-400"></i>
                                            <p className="text-base font-medium text-gray-900 dark:text-white">
                                                {student.institution?.name}
                                            </p>
                                        </div>
                                    </div>
                                    <Link href={route('admin.institutions.show', student.institution?.id)}>
                                        <Button
                                            icon="pi pi-external-link"
                                            rounded
                                            size="small"
                                            severity="info"
                                            tooltip="Kurumu Görüntüle"
                                            tooltipOptions={{ position: 'left' }}
                                        />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {student.mentor_teacher && (
                        <Card title="Mentör Öğretmen Bilgileri" className="shadow-sm mt-6">
                            <div className="mb-4 flex items-center gap-3 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <i className="pi pi-user text-green-600 dark:text-green-400"></i>
                                        <div>
                                            <p className="text-base font-medium text-gray-900 dark:text-white">
                                                {student.mentor_teacher.name}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Mentör Öğretmen
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <Link href={route('admin.teachers.show', student.mentor_teacher.id)}>
                                    <Button
                                        icon="pi pi-external-link"
                                        rounded
                                        size="small"
                                        severity="success"
                                        tooltip="Öğretmeni Görüntüle"
                                        tooltipOptions={{ position: 'left' }}
                                    />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">E-posta</p>
                                    <p className="mt-1 text-base text-gray-900 dark:text-white">{student.mentor_teacher.email}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Telefon</p>
                                    <p className="mt-1 text-base text-gray-900 dark:text-white">{student.mentor_teacher.phone}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Durum</p>
                                    <div className="mt-1">
                                        <Tag 
                                            value={student.mentor_teacher.is_active ? 'Aktif' : 'Pasif'} 
                                            severity={student.mentor_teacher.is_active ? 'success' : 'danger'}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kapasite</p>
                                    <p className="mt-1 text-base text-gray-900 dark:text-white">{student.mentor_teacher.capacity} Öğrenci</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Bağlantı Tarihi</p>
                                    <p className="mt-1 text-base text-gray-900 dark:text-white">
                                        {new Date(student.mentor_teacher.pivot.created_at).toLocaleDateString('tr-TR')}
                                    </p>
                                </div>
                            </div>
                        </Card>
                    )}

                    <Card title="Son Sınav Performansı" className="shadow-sm mt-6">
                        <Chart type="radar" data={examChartData} options={chartOptions} className="w-full" />
                    </Card>

                    <Card title="Aylık İlerleme" className="shadow-sm mt-6">
                        <Chart type="line" data={progressChartData} options={chartOptions} />
                    </Card>
                </div>

                {/* Sağ Kolon - Hızlı Erişim ve Devam Durumu */}
                <div className="lg:col-span-1">
                    <Card title="Hızlı Erişim" className="shadow-sm">
                        <div className="grid grid-cols-1 gap-3">
                            <Button 
                                label="Sınav Sonuçları" 
                                icon="pi pi-chart-bar" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Ders Programı" 
                                icon="pi pi-calendar" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Ödev Takibi" 
                                icon="pi pi-check-square" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Devamsızlık Bilgisi" 
                                icon="pi pi-clock" 
                                className="p-button-outlined"
                                size="small"
                            />
                            <Button 
                                label="Veli Bilgileri" 
                                icon="pi pi-users" 
                                className="p-button-outlined"
                                size="small"
                            />
                        </div>
                    </Card>

                    <Card title="Devam Durumu" className="shadow-sm mt-6">
                        <Chart type="doughnut" data={attendanceChartData} options={chartOptions} />
                    </Card>

                    <Card title="Notlar" className="shadow-sm mt-6">
                        <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                            <i className="pi pi-info-circle text-4xl mb-2"></i>
                            <p>Henüz not eklenmemiş.</p>
                        </div>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
} 