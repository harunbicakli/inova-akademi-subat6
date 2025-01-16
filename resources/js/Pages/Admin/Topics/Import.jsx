import { useState, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { FileUpload } from 'primereact/fileupload';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import { Dialog } from 'primereact/dialog';
import { BlockUI } from 'primereact/blockui';
import MainLayout from '@/Layouts/MainLayout';
import GradeSelect from '@/Components/GradeSelect';
import toast from 'react-hot-toast';
import axios from 'axios';

// Kolon başlıkları için mapping
const columnTitles = {
    'topic': 'Konu',
    'lesson': 'Ders',
    'code': 'Konu Kodu',
    'grade': 'Sınıf'
};

export default function Import({ maxFileSize, lessons }) {
    const { csrf_token } = usePage().props;
    const [uploading, setUploading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);
    const [lessonMappings, setLessonMappings] = useState({});
    const [defaultLesson, setDefaultLesson] = useState(null);
    const [defaultGrade, setDefaultGrade] = useState(null);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const fileUploadRef = useRef(null);

    const uploadHandler = async (e) => {
        onTemplateUpload(e);
    };

    const onTemplateSelect = (e) => {
        const file = e.files[0];
        const allowedTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
        
        if (!allowedTypes.includes(file.type)) {
            toast.error('Lütfen sadece Excel dosyası yükleyin (.xlsx, .xls)');
            return;
        }

        if (file.size > maxFileSize * 1024 * 1024) {
            toast.error(`Dosya boyutu ${maxFileSize}MB'dan küçük olmalıdır`);
            return;
        }
    };

    const onTemplateUpload = async (e) => {
        setUploading(true);
        setBlocked(true);
        const formData = new FormData();
        formData.append('file', e.files[0]);
        formData.append('_token', csrf_token);

        try {
            const response = await axios.post(route('admin.topics.import.store'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-CSRF-TOKEN': csrf_token
                }
            });

            if (response.data.success) {
                setAnalysisData(response.data.data);
                toast.success(response.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || 'Bir hata oluştu');
        } finally {
            setUploading(false);
        }
    };

    const onTemplateRemove = () => {
        setAnalysisData(null);
        setLessonMappings({});
        setDefaultLesson(null);
        setDefaultGrade(null);
        setBlocked(false);
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleImport = async () => {
        if (!analysisData) return;

        setImporting(true);
        try {
            const requestData = {
                has_grade_column: analysisData.hasGradeColumn,
                default_grade: defaultGrade || null
            };

            if (analysisData.hasLessonColumn) {
                requestData.lesson_mappings = {};
                Object.entries(lessonMappings).forEach(([key, value]) => {
                    if (value && value.id) {
                        requestData.lesson_mappings[key] = value.id;
                    }
                });
            } else {
                requestData.default_lesson_id = defaultLesson?.id || null;
            }

            const response = await axios.post(route('admin.topics.import.complete'), requestData);

            if (response.data.success) {
                toast.success(response.data.message);
                router.visit(route('admin.topics.index'));
            }
        } catch (error) {
            console.log('Import Error:', error);
            toast.error(error.response?.data?.message || 'İçe aktarma sırasında bir hata oluştu');
        } finally {
            setImporting(false);
        }
    };

    const headerTemplate = (options) => {
        const { className, chooseButton, uploadButton, cancelButton } = options;
        
        return (
            <div className={className} style={{ backgroundColor: 'transparent', display: 'flex', alignItems: 'center' }}>
                {chooseButton}
                {uploadButton}
                {cancelButton}
                <Button 
                    type="button"
                    icon="pi pi-download" 
                    rounded
                    outlined
                    severity="help"
                    onClick={() => window.open(route('admin.topics.import.template'), '_blank')}
                    className="ml-3"
                    tooltip="Örnek Şablon İndir"
                    tooltipOptions={{ position: 'bottom' }}
                />
            </div>
        );
    };

    const itemTemplate = (file, props) => {
        return (
            <div className="flex align-items-center flex-wrap">
                <div className="flex align-items-center" style={{ width: '40%' }}>
                    <span className="flex flex-column text-left ml-3">
                        {file.name}
                        <small className="text-gray-500">{formatFileSize(file.size)}</small>
                    </span>
                </div>
                <Tag value="Excel" severity="success" className="ml-auto" />
            </div>
        );
    };

    const emptyTemplate = () => {
        return (
            <div className="flex flex-col items-center justify-center gap-4 p-8">
                <i className="pi pi-file-excel text-4xl text-gray-500 dark:text-gray-400" />
                <span className="text-gray-500 dark:text-gray-400">
                    Excel dosyanızı buraya sürükleyip bırakın <br/> veya seçmek için tıklayın
                </span>
            </div>
        );
    };

    const chooseOptions = {
        icon: 'pi pi-fw pi-file-excel',
        iconOnly: false,
        className: 'custom-choose-btn p-button-outlined p-button-secondary'
    };

    const uploadOptions = {
        icon: 'pi pi-fw pi-cloud-upload',
        iconOnly: false,
        className: 'custom-upload-btn p-button-success'
    };

    const cancelOptions = {
        icon: 'pi pi-fw pi-times',
        iconOnly: false,
        className: 'custom-cancel-btn p-button-danger'
    };

    const renderAnalysisResults = () => {
        if (!analysisData) return null;

        return (
            <Card className="mt-4">
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Analiz Sonuçları</h2>
                        <div className="flex gap-2">
                            <Button
                                icon="pi pi-eye"
                                tooltip="Verileri Önizle"
                                onClick={() => setPreviewVisible(true)}
                                size="small"
                                outlined
                            />
                            <Tag value={`${analysisData.totalRows} Satır`} severity="info" />
                        </div>
                    </div>

                    {/* Başlık Eşleştirmeleri */}
                    <div className="flex flex-col gap-2">
                        <h3 className="text-lg font-medium">Başlık Eşleştirmeleri</h3>
                        <DataTable value={Object.entries(analysisData.headerMap)} size="small">
                            <Column field="0" header="Excel Başlığı" />
                            <Column field="1" header="Sistem Başlığı" body={(rowData) => `${rowData[1]+1}. Sütun`} />
                        </DataTable>
                    </div>

                    {/* Ders Eşleştirmeleri */}
                    {analysisData.hasLessonColumn && analysisData.uniqueLessonNames?.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-medium">Ders Eşleştirmeleri</h3>
                            <DataTable value={analysisData.uniqueLessonNames} size="small">
                                <Column field={null} header="Excel'deki Ders" body={(rowData) => rowData} />
                                <Column body={(rowData) => (
                                    <Dropdown
                                        value={lessonMappings[rowData]}
                                        options={lessons}
                                        onChange={(e) => setLessonMappings({ ...lessonMappings, [rowData]: e.value })}
                                        optionLabel="name"
                                        placeholder="Ders Seçin"
                                        className="w-full"
                                    />
                                )} header="Sistemdeki Ders" />
                            </DataTable>
                        </div>
                    )}

                    {/* Varsayılan Ders Seçimi */}
                    {!analysisData.hasLessonColumn && (
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-medium">Varsayılan Ders</h3>
                            <Message severity="info" text="Excel dosyasında ders sütunu bulunamadı. Lütfen varsayılan bir ders seçin." />
                            <Dropdown
                                value={defaultLesson}
                                options={lessons}
                                onChange={(e) => setDefaultLesson(e.value)}
                                optionLabel="name"
                                placeholder="Varsayılan Ders Seçin"
                                className="w-full md:w-96"
                            />
                        </div>
                    )}

                    {/* Sınıf Seçimi */}
                    {!analysisData.hasGradeColumn && (
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-medium">Varsayılan Sınıf</h3>
                            <Message severity="info" text="Excel dosyasında sınıf sütunu bulunamadı. Lütfen varsayılan bir sınıf seçin." />
                            <GradeSelect
                                value={defaultGrade}
                                onChange={(e) => setDefaultGrade(e.value)}
                                className="w-full md:w-96"
                            />
                        </div>
                    )}

                    {/* İçe Aktarma Butonu */}
                    <div className="flex justify-end mt-4">
                        <Button
                            label="İçe Aktar"
                            icon="pi pi-check"
                            loading={importing}
                            onClick={handleImport}
                            disabled={
                                (analysisData.hasLessonColumn && Object.keys(lessonMappings).length !== analysisData.uniqueLessonNames?.length) ||
                                (!analysisData.hasLessonColumn && !defaultLesson) ||
                                (!analysisData.hasGradeColumn && !defaultGrade)
                            }
                        />
                    </div>
                </div>
            </Card>
        );
    };

    const renderPreviewModal = () => {
        if (!analysisData) return null;

        return (
            <Dialog
                header="Excel Verilerini Önizle"
                visible={previewVisible}
                onHide={() => setPreviewVisible(false)}
                style={{ width: '90vw' }}
                maximizable
            >
                <DataTable value={analysisData.rows} size="small" scrollable scrollHeight="500px">
                    {Object.keys(analysisData.headerMap).map((key) => (
                        <Column key={key} field={key} header={columnTitles[key] || key} />
                    ))}
                </DataTable>
            </Dialog>
        );
    };

    return (
        <MainLayout>
            <Head title="Konuları İçe Aktar" />

            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Konuları İçe Aktar</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Excel dosyanızı yükleyerek toplu konu girişi yapabilirsiniz. Örnek şablonu indirip kullanabilirsiniz.
                    </p>
                </div>

                <BlockUI blocked={blocked} template={<i className="pi pi-lock text-4xl" />}>
                    <Card>
                        <FileUpload
                            ref={fileUploadRef}
                            name="file"
                            url={route('admin.topics.import.store')}
                            accept=".xlsx,.xls"
                            maxFileSize={maxFileSize * 1024 * 1024}
                            onSelect={onTemplateSelect}
                            onUpload={onTemplateUpload}
                            uploadHandler={uploadHandler}
                            onError={() => {
                                toast.error('Dosya yüklenirken bir hata oluştu');
                            }}
                            onClear={onTemplateRemove}
                            headerTemplate={headerTemplate}
                            itemTemplate={itemTemplate}
                            emptyTemplate={emptyTemplate}
                            chooseOptions={chooseOptions}
                            uploadOptions={uploadOptions}
                            cancelOptions={cancelOptions}
                            className="w-full"
                            customUpload={true}
                            auto={false}
                        />

                        {uploading && (
                            <div className="mt-4">
                                <ProgressBar mode="indeterminate" style={{ height: '6px' }} />
                            </div>
                        )}
                    </Card>
                </BlockUI>

                {renderAnalysisResults()}
                {renderPreviewModal()}
            </div>
        </MainLayout>
    );
} 