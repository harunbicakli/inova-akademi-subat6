import MainLayout from '@/Layouts/MainLayout';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { FilterMatchMode } from 'primereact/api';
import { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Toolbar } from 'primereact/toolbar';
import { Head, usePage, WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';

export default function Logs() {
    const { logs } = usePage().props;
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        level: { value: null, matchMode: FilterMatchMode.EQUALS },
        environment: { value: null, matchMode: FilterMatchMode.EQUALS },
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [selectedLog, setSelectedLog] = useState(null);
    const [visible, setVisible] = useState(false);

    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };
        _filters['global'].value = value;
        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const renderHeader = () => {
        return (
            <Toolbar
                className="mb-4 p-2"
                start={
                    <div className="flex flex-wrap gap-2">
                        <IconField className="w-full md:w-96">
                            <InputIcon icon="pi pi-search" />
                            <InputText
                                value={globalFilterValue}
                                onChange={onGlobalFilterChange}
                                placeholder="Ara..."
                                className="w-full"
                            />
                        </IconField>
                    </div>
                }
                end={
                    <Button icon="pi-heart-fill pi" rounded size="small" severity="success" tooltip="Sistem Sağlığını Kontrol Et" tooltipOptions={{ position: 'top' }} onClick={() => {
                        window.location.href = '/up'
                    }} />
                }
            />
        );
    };

    const levelBodyTemplate = (rowData) => {
        const severityMap = {
            'ERROR': 'danger',
            'WARNING': 'warning',
            'INFO': 'info',
            'DEBUG': 'success'
        };

        return (
            <Tag
                value={rowData.level}
                severity={severityMap[rowData.level] || 'info'}
            />
        );
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <Button
                icon="pi pi-eye"
                rounded
                size="small"
                severity="info"
                tooltip="Mesajı Görüntüle"
                tooltipOptions={{ position: 'top' }}
                onClick={() => {
                    setSelectedLog(rowData);
                    setVisible(true);
                }}
            />
        );
    };

    return (
        <MainLayout>
            <Head title="Sistem Logları" />

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Sistem Logları
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Sistemde gerçekleşen olayların kayıtları
                    </p>
                </div>
            </div>

            <div>
                {renderHeader()}
                <WhenVisible data={"logs"} fallback={<LoadingSpinner />}>
                    <DataTable
                        value={logs}
                        paginator
                        rows={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        filterDisplay="row"
                        filters={filters}
                        globalFilterFields={['level', 'environment']}
                        emptyMessage="Log kaydı bulunamadı"
                        className="rounded-lg overflow-hidden"
                        stripedRows
                        showGridlines
                        scrollHeight="calc(100vh - 400px)"
                    >
                        <Column
                            field="timestamp"
                            header="Tarih"
                            sortable
                            filter
                            filterPlaceholder="Tarihe göre ara..."
                            style={{ width: '200px' }}
                        />
                        <Column
                            field="level"
                            header="Seviye"
                            body={levelBodyTemplate}
                            sortable
                            filter
                            filterPlaceholder="Seviyeye göre ara..."
                            style={{ width: '150px' }}
                        />
                        <Column
                            field="environment"
                            header="Ortam"
                            sortable
                            filter
                            filterPlaceholder="Ortama göre ara..."
                            style={{ width: '150px' }}
                        />
                        <Column
                            body={actionBodyTemplate}
                            header="İşlemler"
                            style={{ width: '100px' }}
                        />
                    </DataTable>
                </WhenVisible>
            </div>

            <Dialog
                header="Log Detayı"
                visible={visible}
                onHide={() => setVisible(false)}
                style={{ width: '90vw', maxWidth: '768px' }}
                modal
                dismissableMask
            >
                {selectedLog && (
                    <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="font-medium">Tarih</label>
                                <p className="mt-1">{selectedLog.timestamp}</p>
                            </div>
                            <div>
                                <label className="font-medium">Seviye</label>
                                <div className="mt-1">
                                    {levelBodyTemplate(selectedLog)}
                                </div>
                            </div>
                            <div>
                                <label className="font-medium">Ortam</label>
                                <p className="mt-1">{selectedLog.environment}</p>
                            </div>
                        </div>
                        <div>
                            <label className="font-medium">Mesaj</label>
                            <pre className="mt-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg overflow-x-auto whitespace-pre-wrap">
                                {selectedLog.message}
                            </pre>
                        </div>
                    </div>
                )}
            </Dialog>
        </MainLayout>
    );
}