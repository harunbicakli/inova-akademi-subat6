import { Head, usePage, router ,useForm} from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { useState, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';
import CreateModal from './Partials/CreateModal';
import EditModal from './Partials/EditModal';
import ShowModal from './Partials/ShowModal';
import { IconField } from 'primereact/iconfield';
import { InputText } from 'primereact/inputtext';
import { InputIcon } from 'primereact/inputicon';
import { Toolbar } from 'primereact/toolbar';
import { Dropdown } from 'primereact/dropdown';
import { Accordion, AccordionTab } from 'primereact/accordion';
import {toast} from 'react-hot-toast';

export default function Index({ institution, classroom, schedule, curriculums, weeks ,forCopy}) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedCurriculum, setSelectedCurriculum] = useState(null);
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: 'contains' }
    });
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const copyForm = useForm({
        source_schedule_id: null,
    });
    const onGlobalFilterChange = (e) => {
        const value = e.target.value;
        let _filters = { ...filters };

        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };
    const forCopyOptions = useMemo(() => {
        if(forCopy !== undefined){
            return forCopy.filter(item => item.id !== schedule.id);
        }else{
            return [];
        }
    }, [forCopy]);
    const handleCreateSubmit = (data, { resetAllStates }) => {
        router.post(route('admin.institutions.classrooms.schedules.curriculum.store', [
            institution.id,
            classroom.id,
            schedule.id
        ]), data, {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    resetAllStates();
                    setShowCreateModal(false);
                    router.reload({
                        only: ['curriculums']
                    });
                }
            },
            onError: (errors) => {
                console.log('Errors:', errors);
            }
        });
    };

    const handleEditSubmit = (data, { resetAllStates }) => {
        router.put(route('admin.institutions.classrooms.schedules.curriculum.update', {
            institution: institution.id,
            classroom: classroom.id,
            schedule: schedule.id,
            curriculum: selectedCurriculum.id
        }), data, {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    resetAllStates();
                    setShowEditModal(false);
                    setSelectedCurriculum(null);
                    router.reload({
                        only: ['curriculums']
                    });
                }
            },
            onError: (errors) => {
                console.log('Errors:', errors);
            }
        });
    };

    const handleDelete = (item) => {
        confirmDialog({
            message: 'Bu müfredat kaydını silmek istediğinize emin misiniz?',
            header: 'Müfredat Silme',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.curriculum.destroy', [
                    institution.id,
                    classroom.id,
                    schedule.id,
                    item.id
                ]), {
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload({
                                only: ['curriculums']
                            });
                        }
                    },
                });
            }
        });
    };
    const handleDeleteCurriculums = () => {
        confirmDialog({
            message: 'Bu ders programına ait müfredat kayıtlarını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
            header: 'Müfredat Kayıtları Silme',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: () => {
                router.delete(route('admin.institutions.classrooms.schedules.destroyCurriculums', [
                    institution.id,
                    classroom.id,
                    schedule.id
                ]), {
                    onSuccess: ({props}) => {
                        if(props.flash.error === null){
                            router.reload({
                                only: ['curriculums', 'forCopy']
                            });
                        }
                    }
                });
            }
        });
    }
    const handleCopy = () => {
        if(!copyForm.data.source_schedule_id){
            toast.error('Müfredat seçimi yapınız');
            return;
        }
        copyForm.post(route('admin.institutions.classrooms.schedules.curriculum.copy', [
            institution.id,
            classroom.id,
            schedule.id
        ]), {
            onSuccess: ({props}) => {
                if(props.flash.error === null){
                    router.reload({
                        only: ['curriculums', 'forCopy']
                    });
                    copyForm.reset();
                }
            }
        });
    };
    const actionTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-eye"
                    severity="info"
                    rounded
                    size="small"
                    tooltip="Detaylar"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => {
                        setSelectedCurriculum(rowData);
                        setShowDetailsModal(true);
                    }}
                />
                <Button
                    icon="pi pi-pencil"
                    severity="warning"
                    rounded
                    size="small"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => {
                        setSelectedCurriculum(rowData);
                        setShowEditModal(true);
                    }}
                />
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    size="small"
                    tooltip="Sil"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleDelete(rowData)}
                />
            </div>
        );
    };

    const leftToolbarTemplate = () => {
        return (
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
                <Button
                    icon="pi pi-file-excel"
                    tooltip="Excel İndir"
                    size="small"
                    rounded
                    outlined
                    severity="info"
                    onClick={() => {
                        window.location.href = route('admin.institutions.classrooms.schedules.curriculum.export', [
                            institution.id,
                            classroom.id,
                            schedule.id
                        ]);
                    }}
                />
               
            </div>
        );
    };

    const rightToolbarTemplate = () => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-plus"
                    label="Yeni Hafta"
                    tooltip="Yeni Haftaya Müfredat Ekle"
                    tooltipOptions={{ position: 'top' }}
                    size="small"
                    severity="success"
                    onClick={() => setShowCreateModal(true)}
                />
                
                <Button
                    icon="pi pi-arrow-left"
                    label="Geri Dön"
                    size="small"
                    severity="secondary"
                    onClick={() => router.get(route('admin.institutions.classrooms.schedules.show', {
                        institution: institution.id,
                        classroom: classroom.id,
                        schedule: schedule.id
                    }))}
                />
            </div>
        );
    };
    const renderHeader = () => {
        return (
            <Toolbar
                left={leftToolbarTemplate}
                right={rightToolbarTemplate}
                className="mb-4 p-2"
            />
        );
    };
    const header = renderHeader();
    return (
        <MainLayout>
            <Head title={`${classroom.name} - Müfredat Yönetimi`} />

            <div className="flex flex-col gap-6">
                {/* Header Section */}
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Müfredat Yönetimi
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                        {classroom.name} sınıfı için {schedule.academic_period.name} dönemine ait {weeks.length} haftalık müfredatı yönetin.
                        <br />
                        Müfredatlar her ders programına özeldir.
                    </p>
                </div>
                <div className="rounded-lg">
                {header}
                <WhenVisible
                        data="curriculums"
                        fallback={<LoadingSpinner />}
                    >
                        
                        <DataTable
                            value={curriculums}
                            dataKey="id"
                            paginator
                            rows={10}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            emptyMessage="Müfredat kaydı bulunamadı."
                            currentPageReportTemplate="{first} - {last} / {totalRecords}"
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            filters={filters}
                        >
                            <Column field="week_name" header="Hafta" sortable />
                            <Column field="lesson_count" header="Ders Sayısı" sortable />
                            <Column field="topic_count" header="Konu Sayısı" sortable />
                            <Column body={actionTemplate} header="İşlemler" />
                        </DataTable>
                    </WhenVisible>
                </div>
            </div>
            <WhenVisible
                data="forCopy"
                fallback={<LoadingSpinner />}
            >
                <Accordion className="my-4"> 
                    <AccordionTab  header={
                                <div className="flex align-items-center gap-2">
                                    <i className="pi pi-copy text-green-500" />
                                    <span className="font-semibold">Müfredat Kopyala</span>
                                </div>
                            }>
                        <div className="flex flex-col gap-4">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Kaynak alınacak müfredatı seçiniz. Kaynak seçilen müfredatın akademik dönemi aynı olmalıdır.
                                    <br />
                                    Mevcut müfredatın akademik dönemi: {schedule.academic_period.name}
                                </p>
                            </div>
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1">
                                        <label htmlFor="exportLesson" className="block text-sm font-medium mb-2">
                                            Müfredat Seçimi
                                        </label>
                                        <Dropdown
                                            id="exportLesson"
                                            value={copyForm.data.source_schedule_id}
                                            options={forCopyOptions}
                                            optionLabel="name"
                                            optionValue="id"
                                            onChange={(e) => copyForm.setData('source_schedule_id', e.value)}
                                            placeholder="Müfredat Seçin"
                                            className="w-full"
                                            emptyMessage="Müfredat bulunamadı"
                                            disabled={forCopyOptions.length === 0}
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <Button
                                        label="Müfredatı Kopyala"
                                        icon="pi pi-copy"
                                        severity="success"
                                        size='small'
                                        onClick={handleCopy}
                                        loading={copyForm.processing}
                                        disabled={!copyForm.data.source_schedule_id}
                                    />
                                </div>
                            </div>
                    </AccordionTab>
                    <AccordionTab  header={
                                <div className="flex align-items-center gap-2">
                                    <i className="pi pi-trash text-red-500" />
                                    <span className="font-semibold">Müfredat Kayıtlarını Sil</span>
                                </div>
                            }>
                        <Button
                            label="Müfredat Kayıtlarını Sil"
                            icon="pi pi-trash"
                            severity="danger"
                            size='small'
                            onClick={handleDeleteCurriculums}
                        />
                    </AccordionTab>
                </Accordion>
            </WhenVisible>
            <CreateModal
                visible={showCreateModal}
                onHide={() => setShowCreateModal(false)}
                onSubmit={handleCreateSubmit}
            />

            {selectedCurriculum && (
                <>
                    <EditModal
                        visible={showEditModal}
                        onHide={() => {
                            setShowEditModal(false);
                            setSelectedCurriculum(null);
                        }}
                        curriculum={selectedCurriculum}
                        onSubmit={handleEditSubmit}
                    />
                    <ShowModal
                        visible={showDetailsModal}
                        onHide={() => {
                            setShowDetailsModal(false);
                            setSelectedCurriculum(null);
                        }}
                        curriculum={selectedCurriculum}
                    />
                </>
            )}
        </MainLayout>
    );
} 