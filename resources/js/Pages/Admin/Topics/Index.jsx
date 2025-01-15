import { useState, useRef, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Toolbar } from 'primereact/toolbar';
import { InputText } from 'primereact/inputtext';
import { Menu } from 'primereact/menu';
import { Dropdown } from 'primereact/dropdown';
import { Chip } from 'primereact/chip';
import { confirmDialog } from 'primereact/confirmdialog';
import { classNames } from 'primereact/utils';
import { toast } from 'react-hot-toast';
import MainLayout from '@/Layouts/MainLayout';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useTopics } from '@/requests/topics';
import GradeSelect from '@/Components/GradeSelect';
import { Tag } from 'primereact/tag';
import { Accordion, AccordionTab } from 'primereact/accordion';

export default function Index({ lessons, filters: initialFilters }) {
    const [filters, setFilters] = useState({
        lesson_id: initialFilters.lesson_id || '',
        grade: initialFilters.grade || '',
        global: initialFilters.global || ''
    });
    const [showAllGrades, setShowAllGrades] = useState(false);
    const [selectedTopics, setSelectedTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [topics, setTopics] = useState([]);
    const menu = useRef(null);
    const dt = useRef(null);
    const [reorderMode, setReorderMode] = useState(false);
    const [exportFilters, setExportFilters] = useState({
        lesson_id: '',
        grade: ''
    });

    const { getByLesson, bulkDestroy, bulkToggleActive, reorder } = useTopics({
        onSuccess: (message, action) => {
            toast.success(message);
            if (action && action !== 'fetch' && filters.lesson_id && filters.grade) {
                fetchTopics();
            }
        },
        onError: (message) => {
            toast.error(message);
        }
    });

    useEffect(() => {
        setShowAllGrades(filters.lesson_id && !filters.grade);
        
        if (filters.lesson_id && (!filters.grade || filters.grade)) {
            fetchTopics();
        } else {
            setTopics([]);
        }
    }, [filters.lesson_id, filters.grade]);

    const fetchTopics = async () => {
        setLoading(true);
        try {
            const response = await getByLesson({
                lesson_id: filters.lesson_id,
                grade: filters.grade || null
            });
            setTopics(response.data);
        } finally {
            setLoading(false);
        }
    };

    const onDragEnd = async (result) => {
        if (!result.destination) return;

        const reorderedTopics = Array.from(topics);
        const [removed] = reorderedTopics.splice(result.source.index, 1);
        reorderedTopics.splice(result.destination.index, 0, removed);

        setTopics(reorderedTopics);

        await reorder({
            lesson_id: filters.lesson_id,
            grade: filters.grade,
            topic_ids: reorderedTopics.map(topic => topic.id)
        });
    };

    const confirmBulkDelete = () => {
        confirmDialog({
            message: 'Seçili konuları silmek istediğinize emin misiniz?',
            header: 'Konuları Sil',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => bulkDestroy({ ids: selectedTopics.map(topic => topic.id) })
        });
    };

    const confirmBulkToggleActive = (isActive) => {
        confirmDialog({
            message: `Seçili konuları ${isActive ? 'aktif' : 'pasif'} yapmak istediğinize emin misiniz?`,
            header: `Konuları ${isActive ? 'Aktif' : 'Pasif'} Yap`,
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            accept: () => bulkToggleActive({ 
                ids: selectedTopics.map(topic => topic.id),
                is_active: isActive
            })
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
                    label: 'Sil',
                    icon: 'pi pi-trash',
                    command: confirmBulkDelete
                }
            ]
        }
    ];

    const leftToolbarTemplate = () => (
        <div className="flex flex-wrap gap-2">
            <IconField>
                <InputIcon icon="pi pi-search" />
                <InputText
                    value={filters.global}
                    onChange={(e) => setFilters(prev => ({ ...prev, global: e.target.value }))}
                    placeholder="Ara..."
                    className="w-full md:w-96"
                />
            </IconField>
            {selectedTopics.length > 0 && (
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

    const rightToolbarTemplate = () => (
        <div className="flex flex-wrap gap-2">
            <Dropdown
                value={filters.lesson_id}
                options={lessons}
                optionLabel="name"
                optionValue="id"
                placeholder="Ders Seçin"
                className="w-full md:w-64"
                onChange={(e) => setFilters(prev => ({ ...prev, lesson_id: e.value }))}
            />
            <GradeSelect
                value={filters.grade}
                onChange={(e) => setFilters(prev => ({ ...prev, grade: e.value }))}
                className="w-full md:w-48"
                hideLabel
            />
            {filters.lesson_id && filters.grade && (
                <>
                    <Button
                        icon={reorderMode ? "pi pi-times" : "pi pi-sort"}
                        rounded
                        outlined
                        severity={reorderMode ? "danger" : "secondary"}
                        tooltip={reorderMode ? "Sıralama Modunu Kapat" : "Sıralama Modunu Aç"}
                        tooltipOptions={{ position: 'left' }}
                        onClick={() => setReorderMode(!reorderMode)}
                    />
                    
                </>
            )}

            {!reorderMode && (
                <Button
                    label="Yeni Konu"
                    icon="pi pi-plus"
                    size="small"
                    severity="success"
                    tooltip="Yeni Konu Ekle"
                    tooltipOptions={{ position: 'left' }}
                    onClick={handleCreate}
                />
            )}  
        </div>
    );

    const handleCreate = () => {
        const params = {};
        
        if (filters.lesson_id) {
            params.lesson_id = filters.lesson_id;
        }
        
        if (filters.grade) {
            params.grade = filters.grade;
        }

        router.visit(route('admin.topics.create', params), {
            preserveState: true
        });
    };

    const statusBodyTemplate = (rowData) => (
        <Chip
            label={rowData.is_active ? 'Aktif' : 'Pasif'}
            className={classNames({
                'bg-green-100 text-green-700': rowData.is_active,
                'bg-red-100 text-red-700': !rowData.is_active
            })}
        />
    );

    const actionsBodyTemplate = (rowData) => (
        <div className="flex gap-2 justify-center">
            <Button
                icon="pi pi-pencil"
                size="small"
                rounded
                severity="warning"
                tooltip="Düzenle"
                tooltipOptions={{ position: 'bottom' }}
                onClick={() => router.visit(route('admin.topics.edit', rowData.id))}
            />
            <Button
                icon="pi pi-trash"
                size="small"
                rounded
                severity="danger"
                tooltip="Sil"
                tooltipOptions={{ position: 'bottom' }}
                onClick={() => confirmDialog({
                    message: 'Bu konuyu silmek istediğinize emin misiniz?',
                    header: 'Konuyu Sil',
                    icon: 'pi pi-exclamation-triangle',
                    acceptClassName: 'p-button-danger',
                    acceptLabel: 'Evet',
                    rejectLabel: 'Hayır',
                    accept: () => bulkDestroy({ ids: [rowData.id] })
                })}
            />
        </div>
    );

    const getEmptyMessage = () => {
        if (!filters.lesson_id) {
            return 'Lütfen ders ve sınıf seçiniz';
        }
        return 'Konu bulunamadı';
    };

    const onRowReorder = async (e) => {
        const reorderedTopics = e.value;
        setTopics(reorderedTopics);

        await reorder({
            lesson_id: filters.lesson_id,
            grade: filters.grade,
            topic_ids: reorderedTopics.map(topic => topic.id)
        });
    };

    const columns = [
        !reorderMode && {
            selectionMode: !reorderMode ? 'multiple' : null,
            headerStyle: { width: '3rem' }
        },
        {
            rowReorder:reorderMode,
            bodyStyle:reorderMode ? { cursor: 'move' } : undefined,
            style:{ width: '3rem' }
        },
        {
            field: 'name',
            header: 'Konu',
            sortable: true,
        },
        {
            field: 'code',
            header: 'Kod',
            sortable: true
        },
        showAllGrades && {
            field: 'grade',
            header: 'Sınıf',
            sortable: true,
            body: (rowData) => `${rowData.grade}. Sınıf`
        },
        {
            field: 'order',
            header: 'Sıra',
            sortable: true,
            headerStyle: { width: '8rem' }
        },
        {
            field: 'is_active',
            header: 'Durum',
            sortable: true,
            body: statusBodyTemplate
        },
        !reorderMode && {
            body: actionsBodyTemplate,
            headerStyle: { width: '5rem' }
        }
    ].filter(Boolean);

    const handleExport = () => {
        if (!exportFilters.lesson_id) return;

        const params = new URLSearchParams({
            lesson_id: exportFilters.lesson_id
        });

        if (exportFilters.grade) {
            if (!Array.isArray(exportFilters.grade)) {
                params.append('grade', exportFilters.grade);
            } 
            else if (exportFilters.grade.length > 0) {
                exportFilters.grade.forEach(grade => {
                    params.append('grade[]', grade);
                });
            }
        }

        window.location.href = `${route('admin.topics.export')}?${params.toString()}`;
    };

    return (
        <MainLayout>
            <Head title="Konular" />
            <Menu model={menuItems} popup ref={menu} />

            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Konular</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Sistemdeki tüm konuları burada yönetebilirsiniz. Konuları derse ve sınıfa göre filtreleyebilir, 
                        sıralayabilir ve toplu işlemler yapabilirsiniz.
                        <br />
                        Sıralama modunu açmak için Ders ve Sınıf seçilip Sıralama Modunu Aç butonuna basınız.
                    </p>
                </div>

                <div className="card">
                    <Toolbar 
                        left={leftToolbarTemplate} 
                        right={rightToolbarTemplate} 
                        className="mb-4 p-2"
                    />

                    <DataTable
                        ref={dt}
                        value={topics}
                        selection={!reorderMode ? selectedTopics : undefined}
                        onSelectionChange={(e) => setSelectedTopics(e.value)}
                        dataKey="id"
                        loading={loading}
                        emptyMessage={getEmptyMessage()}
                        paginator={!reorderMode}
                        rows={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                        currentPageReportTemplate="{first} - {last} / {totalRecords}"
                        globalFilter={filters.global}
                        className="datatable-responsive"
                        filterDisplay="menu"
                        reorderableRows={reorderMode}
                        onRowReorder={onRowReorder}
                    >
                        {columns.map((col, i) => {
                            if (col.selectionMode) {
                                return <Column key={i} selectionMode={col.selectionMode} headerStyle={col.headerStyle} />;
                            }
                            if(col.rowReorder){
                                return <Column {...col} />
                            }
                            return (
                                <Column
                                    key={i}
                                    field={col.field}
                                    header={col.header}
                                    sortable={col.sortable}
                                    body={col.body}
                                    headerStyle={col.headerStyle}
                                />
                            );
                        })}
                    </DataTable>

                    <Accordion className="mt-4">
                        <AccordionTab
                            header={
                                <div className="flex align-items-center gap-2">
                                    <i className="pi pi-file-excel text-green-500" />
                                    <span className="font-semibold">Excel'e Aktar</span>
                                </div>
                            }
                        >
                            <div className="flex flex-col gap-4">
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1">
                                        <label htmlFor="exportLesson" className="block text-sm font-medium mb-2">
                                            Ders
                                        </label>
                                        <Dropdown
                                            id="exportLesson"
                                            value={exportFilters.lesson_id}
                                            options={lessons}
                                            optionLabel="name"
                                            optionValue="id"
                                            onChange={(e) => setExportFilters(prev => ({ ...prev, lesson_id: e.value }))}
                                            placeholder="Ders Seçin"
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label htmlFor="exportGrade" className="block text-sm font-medium mb-2">
                                            Sınıf (Opsiyonel)
                                        </label>
                                        <GradeSelect
                                            id="exportGrade"
                                            value={exportFilters.grade}
                                            onChange={(e) => setExportFilters(prev => ({ ...prev, grade: e.value }))}
                                            className="w-full"
                                            hideLabel
                                            multiple
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <Button
                                        label="Excel'e Aktar"
                                        icon="pi pi-file-excel"
                                        severity="success"
                                        onClick={handleExport}
                                        disabled={!exportFilters.lesson_id}
                                    />
                                </div>
                            </div>
                        </AccordionTab>
                    </Accordion>
                </div>
            </div>
        </MainLayout>
    );
} 