import React, { useState, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { confirmDialog } from 'primereact/confirmdialog';
import { toast } from 'react-hot-toast';
import { Menu } from 'primereact/menu';
import SpecialDayForm from './SpecialDayForm';
import ImportHolidaysForm from './ImportHolidaysForm';
import { Dialog } from 'primereact/dialog';

export default function Index({ institution, specialDays }) {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        title: { value: null, matchMode: FilterMatchMode.CONTAINS },
        description: { value: null, matchMode: FilterMatchMode.CONTAINS }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [showImportForm, setShowImportForm] = useState(false);
    const [editingSpecialDay, setEditingSpecialDay] = useState(null);
    const [selectedSpecialDays, setSelectedSpecialDays] = useState([]);
    const menu = useRef(null);
    const descriptionOP = useRef(null);
    const [showDescriptionModal, setShowDescriptionModal] = useState(false);
    const [selectedDescription, setSelectedDescription] = useState('');

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const confirmBulkDelete = () => {
        confirmDialog({
            message: 'Seçili özel günleri silmek istediğinize emin misiniz?',
            header: 'Özel Günleri Sil',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => {
                router.post(route('admin.institutions.special-days.bulk-destroy', institution.id), {
                    ids: selectedSpecialDays.map(day => day.id),
                    preserveScroll: true,
                    onSuccess: (page) => {
                        if (page.props.flash.success) {
                            toast.success(page.props.flash.success);
                        }
                        setSelectedSpecialDays([]);
                    }
                });
            }
        });
    };

    const confirmBulkToggleActive = (isActive) => {
        confirmDialog({
            message: `Seçili özel günleri ${isActive ? 'aktif' : 'pasif'} yapmak istediğinize emin misiniz?`,
            header: `Özel Günleri ${isActive ? 'Aktif' : 'Pasif'} Yap`,
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => {
                router.put(route('admin.institutions.special-days.bulk-toggle-active', institution.id), {
                    ids: selectedSpecialDays.map(day => day.id),
                    is_active: isActive,
                    preserveScroll: true,
                    onSuccess: (page) => {
                        if (page.props.flash.success) {
                            toast.success(page.props.flash.success);
                        }
                        setSelectedSpecialDays([]);
                    }
                });
            }
        });
    };

    const confirmBulkToggleHoliday = (isHoliday) => {
        confirmDialog({
            message: `Seçili özel günleri ${isHoliday ? 'tatil' : 'tatil değil'} olarak işaretlemek istediğinize emin misiniz?`,
            header: `Özel Günleri ${isHoliday ? 'Tatil' : 'Tatil Değil'} Yap`,
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => {
                router.put(route('admin.institutions.special-days.bulk-toggle-holiday', institution.id), {
                    ids: selectedSpecialDays.map(day => day.id),
                    is_holiday: isHoliday,
                    preserveScroll: true,
                    onSuccess: (page) => {
                        if (page.props.flash.success) {
                            toast.success(page.props.flash.success);
                        }
                        setSelectedSpecialDays([]);
                    }
                });
            }
        });
    };

    const menuItems = [
        {
            label: 'Toplu İşlemler',
            items: [
                {
                    label: 'Aktif Yap',
                    icon: 'pi pi-check',
                    command: () => confirmBulkToggleActive(true)
                },
                {
                    label: 'Pasif Yap',
                    icon: 'pi pi-times',
                    command: () => confirmBulkToggleActive(false)
                },
                {
                    separator: true
                },
                {
                    label: 'Tatil Yap',
                    icon: 'pi pi-calendar',
                    command: () => confirmBulkToggleHoliday(true)
                },
                {
                    label: 'Tatil İptal Et',
                    icon: 'pi pi-calendar-times',
                    command: () => confirmBulkToggleHoliday(false)
                },
                {
                    separator: true
                },
                {
                    label: 'Sil',
                    icon: 'pi pi-trash',
                    command: confirmBulkDelete
                }
            ]
        }
    ];

    const renderHeader = () => {
        const leftContents = (
            <div className="flex gap-2">
                <IconField iconPosition="left" className="w-full md:w-96">
                    <InputIcon className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Ara..."
                        className="w-full"
                    />
                </IconField>
                {selectedSpecialDays.length > 0 && (
                    <Button
                        icon="pi pi-ellipsis-v"
                        rounded
                        outlined
                        severity="secondary"
                        onClick={(e) => menu.current?.toggle(e)}
                        tooltip="Toplu İşlemler"
                        tooltipOptions={{ position: 'top' }}
                    />
                )}
            </div>
        );

        const rightContents = (
            <div className="flex gap-2">
                <Button
                    label="Google Takvimden İçe Aktar"
                    icon="pi pi-google"
                    onClick={() => setShowImportForm(true)}
                    severity="help"
                    size="small"
                />
                <Button
                    label="Yeni Özel Gün"
                    icon="pi pi-plus"
                    size="small"
                    onClick={() => {
                        setEditingSpecialDay(null);
                        setShowForm(true);
                    }}
                />
            </div>
        );

        return (
            <Toolbar
                left={leftContents}
                right={rightContents}
                className="mb-4 p-2"
            />
        );
    };

    const header = renderHeader();

    const dateTemplate = (rowData) => {
        return new Date(rowData.date).toLocaleDateString('tr-TR');
    };

    const statusTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm ${
                    rowData.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                    {rowData.is_active ? 'Aktif' : 'Pasif'}
                </span>
            </div>
        );
    };

    const holidayTemplate = (rowData) => {
        return (
            <span className={`px-3 py-1 rounded-full text-sm ${
                rowData.is_holiday
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
            }`}>
                {rowData.is_holiday ? 'Evet' : 'Hayır'}
            </span>
        );
    };

    const sourceTemplate = (rowData) => {
        return (
            <div className="flex items-center gap-2">
                <i className={`pi ${rowData.source === 'google_calendar' ? 'pi-google' : 'pi-user'} text-lg`}></i>
                <span>{rowData.source === 'google_calendar' ? 'Google' : 'Manuel'}</span>
            </div>
        );
    };

    const actionTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-pencil"
                    rounded
                    severity="warning"
                    size="small"
                    onClick={() => {
                        setEditingSpecialDay(rowData);
                        setShowForm(true);
                    }}
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    severity="danger"
                    size="small"
                    onClick={() => handleDelete(rowData)}
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        );
    };

    const handleDelete = (specialDay) => {
        confirmDialog({
            message: 'Bu özel günü silmek istediğinize emin misiniz?',
            header: 'Özel Gün Silme',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => {
                router.delete(route('admin.institutions.special-days.destroy', [institution.id, specialDay.id]), {
                    preserveScroll: true,
                    onSuccess: (page) => {
                        if (page.props.flash.success) {
                            toast.success(page.props.flash.success);
                        }
                    }
                });
            }
        });
    };

    const descriptionTemplate = (rowData) => {
        const description = rowData.description || '';
        const truncatedText = description.length > 45 ? description.substring(0, 45) + '...' : description;

        return (
            <span 
                className="cursor-pointer hover:text-blue-500"
                onClick={() => {
                    setSelectedDescription(description);
                    setShowDescriptionModal(true);
                }}
            >
                {truncatedText}
            </span>
        );
    };

    return (
        <MainLayout>
            <Head title={`${institution.name} - Özel Günler`} />
            <Menu model={menuItems} popup ref={menu} />
            
            <div className="pb-6">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    Özel Günler
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {institution.name} kurumuna ait özel günleri yönetin
                </p>
            </div>

            <div className="rounded-lg">
                {header}
                <DataTable
                    value={specialDays}
                    selection={selectedSpecialDays}
                    onSelectionChange={(e) => setSelectedSpecialDays(e.value)}
                    dataKey="id"
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    className="rounded-lg overflow-hidden"
                    emptyMessage="Kayıt bulunamadı."
                    filters={filters}
                    filterDisplay="row"
                    globalFilterFields={['title', 'description']}
                    currentPageReportTemplate="{first} - {last} / {totalRecords}"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                >
                    <Column 
                        selectionMode="multiple" 
                        headerStyle={{ width: '3rem' }}
                    />
                    <Column
                        field="date"
                        header="Tarih"
                        body={dateTemplate}
                        sortable
                        filter
                        filterPlaceholder="Tarih Ara"
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="title"
                        header="Başlık"
                        filter
                        filterPlaceholder="Başlık Ara"
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="description"
                        header="Açıklama"
                        body={descriptionTemplate}
                        filter
                        filterPlaceholder="Açıklama Ara"
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="is_holiday"
                        header="Tatil"
                        body={holidayTemplate}
                        sortable
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="is_active"
                        header="Durum"
                        body={statusTemplate}
                        sortable
                        className="dark:text-gray-200"
                    />
                    <Column
                        field="source"
                        header="Kaynak"
                        body={sourceTemplate}
                        className="dark:text-gray-200"
                    />
                    <Column
                        body={actionTemplate}
                        style={{ width: '120px' }}
                        className="dark:text-gray-200"
                    />
                </DataTable>
            </div>

            <Dialog
                visible={showDescriptionModal}
                onHide={() => setShowDescriptionModal(false)}
                header="Açıklama"
                className="w-full md:w-1/2 lg:w-1/3"
            >
                <div className="p-4">
                    {selectedDescription}
                </div>
            </Dialog>

            <SpecialDayForm
                visible={showForm}
                onHide={() => setShowForm(false)}
                institution={institution}
                specialDay={editingSpecialDay}
                onSuccess={() => {
                    setShowForm(false);
                    setEditingSpecialDay(null);
                }}
            />

            <ImportHolidaysForm
                visible={showImportForm}
                onHide={() => setShowImportForm(false)}
                institution={institution}
                onSuccess={() => setShowImportForm(false)}
            />
        </MainLayout>
    );
} 