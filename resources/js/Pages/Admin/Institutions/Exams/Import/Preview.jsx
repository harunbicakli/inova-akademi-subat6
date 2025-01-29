import React, { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { useForm } from '@inertiajs/react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { InputNumber } from 'primereact/inputnumber';
import { router } from '@inertiajs/react';
import { classNames } from 'primereact/utils';
import { toast } from 'react-hot-toast';

const Preview = ({ institution, exam, validatedRecords, unvalidatedRecords, students }) => {
    const [editDialog, setEditDialog] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const { data, setData, post, processing } = useForm({
        validatedRecords: validatedRecords,
        unvalidatedRecords: unvalidatedRecords.map(record => ({
            ...record,
            selected_student_id: null
        }))
    });

    // Toplam istatistikleri hesapla
    const totals = useMemo(() => {
        const result = {
            validatedTotal: {
                correct: 0,
                wrong: 0,
                empty: 0
            },
            unvalidatedTotal: {
                correct: 0,
                wrong: 0,
                empty: 0
            }
        };

        data.validatedRecords.forEach(record => {
            record.answers.forEach(answer => {
                result.validatedTotal.correct += answer.correct_count;
                result.validatedTotal.wrong += answer.wrong_count;
                result.validatedTotal.empty += answer.empty_count;
            });
        });

        data.unvalidatedRecords.forEach(record => {
            record.answers.forEach(answer => {
                result.unvalidatedTotal.correct += answer.correct_count;
                result.unvalidatedTotal.wrong += answer.wrong_count;
                result.unvalidatedTotal.empty += answer.empty_count;
            });
        });

        return result;
    }, [data]);

    // Kayıt düzenleme geçerliliğini kontrol et
    const isValidRecord = (record) => {
        return record.answers.every(answer => {
            const lessonDetail = exam.exam_schema.details.find(d => d.lesson_id === answer.lesson_id);
            const total = answer.correct_count + answer.wrong_count + answer.empty_count;
            return total === lessonDetail.question_count;
        });
    };

    const handleStudentSelect = (value, rowData) => {
        setData('unvalidatedRecords', data.unvalidatedRecords.map(record => {
            if (record.row_number === rowData.row_number) {
                return { ...record, selected_student_id: value };
            }
            return record;
        }));
    };

    const handleEditRecord = (record) => {
        setSelectedRecord(record);
        setEditDialog(true);
    };

    const handleAnswerChange = (lessonId, field, value) => {
        const updatedRecord = {
            ...selectedRecord,
            answers: selectedRecord.answers.map(answer => {
                if (answer.lesson_id === lessonId) {
                    const lessonDetail = exam.exam_schema.details.find(d => d.lesson_id === lessonId);
                    const newAnswer = { ...answer };
                    
                    // Yeni değeri kontrol et
                    const otherField = field === 'correct_count' ? 'wrong_count' : 'correct_count';
                    const otherValue = newAnswer[otherField];
                    
                    // Toplam soru sayısını aşmayacak şekilde kontrol et
                    if (value + otherValue > lessonDetail.question_count) {
                        return answer; // Değişikliği iptal et
                    }
                    
                    newAnswer[field] = value;
                    newAnswer.empty_count = lessonDetail.question_count - (newAnswer.correct_count + newAnswer.wrong_count);
                    
                    return newAnswer;
                }
                return answer;
            })
        };
        setSelectedRecord(updatedRecord);
    };

    const saveEditedRecord = () => {
        if (!isValidRecord(selectedRecord)) return;

        const newData = {
            ...data,
            validatedRecords: data.validatedRecords.map(record => 
                record.row_number === selectedRecord.row_number ? selectedRecord : record
            ),
            unvalidatedRecords: data.unvalidatedRecords.map(record =>
                record.row_number === selectedRecord.row_number ? selectedRecord : record
            )
        };
        setData(newData);
        setEditDialog(false);
    };

    const handleDelete = (record) => {
        const newData = {
            ...data,
            validatedRecords: data.validatedRecords.filter(r => r.row_number !== record.row_number),
            unvalidatedRecords: data.unvalidatedRecords.filter(r => r.row_number !== record.row_number)
        };
        setData(newData);
        toast.success('Kayıt başarıyla silindi.');
    };

    const answersTemplate = (rowData) => {
        return (
            <div className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2">
                    {rowData.answers.map(answer => {
                        const lessonDetail = exam.exam_schema.details.find(d => d.lesson_id === answer.lesson_id);
                        const total = answer.correct_count + answer.wrong_count + answer.empty_count;
                        const isValid = total === lessonDetail.question_count;

                        return (
                            <div key={answer.lesson_id} 
                                className={classNames(
                                    "p-2 rounded border",
                                    { 'border-red-500': !isValid },
                                    { 'border-green-500': isValid }
                                )}
                            >
                                <div className="font-semibold text-sm mb-1">{answer.lesson_name}</div>
                                <div className="grid grid-cols-3 text-sm gap-1">
                                    <span className="text-green-600">D: {answer.correct_count}</span>
                                    <span className="text-red-600">Y: {answer.wrong_count}</span>
                                    <span className="text-gray-600">B: {answer.empty_count}</span>
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    Toplam: {total}/{lessonDetail.question_count}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const actionTemplate = (rowData) => {
        return (
            <div className="flex gap-2 justify-center">
                <Button
                    icon="pi pi-pencil"
                    severity="warning"
                    rounded
                    size="small"
                    tooltip="Düzenle"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => handleEditRecord(rowData)}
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

    const studentSelectTemplate = (rowData) => {
        return (
            <Dropdown
                value={rowData.selected_student_id}
                options={students}
                onChange={(e) => handleStudentSelect(e.value, rowData)}
                placeholder="Öğrenci Seç"
                className="w-full"
            />
        );
    };

    const handleSubmit = () => {
        const filteredUnvalidatedRecords = data.unvalidatedRecords.filter(record => record.selected_student_id);
        
        // Tüm kayıtların geçerli olduğunu kontrol et
        const allValid = [...data.validatedRecords, ...filteredUnvalidatedRecords].every(isValidRecord);
        
        if (!allValid) {
            toast.error('Bazı kayıtlarda soru sayıları hatalı. Lütfen kontrol ediniz.');
            return;
        }

        post(route('admin.institutions.exams.import.excel.import.complete', {
            institution: institution.id,
            exam: exam.id
        }), {
            validatedRecords: data.validatedRecords,
            unvalidatedRecords: filteredUnvalidatedRecords
        });
    };

    return (
        <MainLayout>
            <Head title="Excel İçe Aktarma Önizleme" />

            <div className="container mx-auto p-4">
                <div className="mb-4">
                    <h1 className="text-2xl font-bold mb-2">Excel İçe Aktarma Önizleme</h1>
                    <p className="text-gray-600 mb-4">
                        {exam.name} sınavı için yüklenen Excel dosyasının önizlemesi
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {/* Geçerli Kayıtlar */}
                    <Card title={`Geçerli Kayıtlar (${data.validatedRecords.length})`}>
                        <DataTable 
                            value={data.validatedRecords} 
                            className="p-datatable-sm"
                            rowClassName={rowData => classNames({
                                'bg-red-50': !isValidRecord(rowData)
                            })}
                        >
                            <Column field="student_name" header="Öğrenci Adı" />
                            <Column field="student_id" header="Öğrenci ID" />
                            <Column body={answersTemplate} header="Ders Bazlı Sonuçlar" />
                            <Column body={actionTemplate} header="İşlemler" style={{ width: '100px' }} />
                        </DataTable>
                    </Card>

                    {/* Geçersiz Kayıtlar */}
                    <Card title={`Geçersiz Kayıtlar (${data.unvalidatedRecords.length})`}>
                        <DataTable 
                            value={data.unvalidatedRecords} 
                            className="p-datatable-sm"
                            rowClassName={rowData => classNames({
                                'bg-red-50': !isValidRecord(rowData)
                            })}
                        >
                            <Column field="student_name" header="Excel'deki İsim" />
                            <Column field="reason" header="Hata Nedeni" />
                            <Column body={answersTemplate} header="Ders Bazlı Sonuçlar" />
                            <Column body={studentSelectTemplate} header="Öğrenci Seç" />
                            <Column body={actionTemplate} header="İşlemler" style={{ width: '100px' }} />
                        </DataTable>
                    </Card>

                    <div className="flex justify-end gap-2">
                        <Button 
                            label="İptal" 
                            severity="secondary" 
                            size="small"
                            icon="pi pi-times"
                            onClick={() => router.visit(route('admin.institutions.exams.import.excel', {
                                institution: institution.id,
                                exam: exam.id
                            }))}
                        />
                        <Button 
                            label="Kaydet" 
                            severity="success"
                            size="small"
                            icon="pi pi-check"
                            loading={processing}
                            onClick={handleSubmit}
                        />
                    </div>
                </div>
            </div>

            {/* Düzenleme Dialog'u */}
            <Dialog 
                visible={editDialog} 
                onHide={() => setEditDialog(false)}
                header="Cevapları Düzenle"
                style={{ width: '50vw' }} breakpoints={{ '960px': '75vw', '641px': '100vw' }}

                footer={
                    <div className="flex justify-end gap-2">
                        <Button 
                            label="İptal" 
                            severity="secondary" 
                            size="small"
                            icon="pi pi-times"
                            onClick={() => setEditDialog(false)}
                        />
                        <Button 
                            label="Kaydet" 
                            severity="success"
                            size="small"
                            icon="pi pi-check"
                            onClick={saveEditedRecord}
                            disabled={!selectedRecord || !isValidRecord(selectedRecord)}
                        />
                    </div>
                }
            >
                {selectedRecord && (
                    <Accordion multiple>
                        {selectedRecord.answers.map(answer => {
                            const lessonDetail = exam.exam_schema.details.find(d => d.lesson_id === answer.lesson_id);
                            const total = answer.correct_count + answer.wrong_count + answer.empty_count;
                            const isValid = total === lessonDetail.question_count;
                            const remaining = lessonDetail.question_count - (answer.correct_count + answer.wrong_count);

                            return (
                                <AccordionTab 
                                    key={answer.lesson_id}
                                    header={
                                        <div className="flex justify-between items-center">
                                            <span>{answer.lesson_name}</span>
                                            <span className={isValid ? 'text-green-600' : 'text-red-600'}>
                                                {total} / {lessonDetail.question_count}
                                            </span>
                                        </div>
                                    }
                                >
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <label>Doğru Sayısı</label>
                                            <InputNumber 
                                                value={answer.correct_count}
                                                onValueChange={(e) => handleAnswerChange(answer.lesson_id, 'correct_count', e.value)}
                                                min={0}
                                                max={lessonDetail.question_count - answer.wrong_count}
                                                showButtons
                                                buttonLayout="horizontal"
                                                decrementButtonClassName="p-button-danger"
                                                incrementButtonClassName="p-button-success"
                                                incrementButtonIcon="pi pi-plus"
                                                decrementButtonIcon="pi pi-minus"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label>Yanlış Sayısı</label>
                                            <InputNumber 
                                                value={answer.wrong_count}
                                                onValueChange={(e) => handleAnswerChange(answer.lesson_id, 'wrong_count', e.value)}
                                                min={0}
                                                max={lessonDetail.question_count - answer.correct_count}
                                                showButtons
                                                buttonLayout="horizontal"
                                                decrementButtonClassName="p-button-danger"
                                                incrementButtonClassName="p-button-success"
                                                incrementButtonIcon="pi pi-plus"
                                                decrementButtonIcon="pi pi-minus"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2 col-span-2">
                                            <label>Kalan Soru Sayısı (Boş)</label>
                                            <InputNumber 
                                                value={remaining}
                                                disabled
                                                className="bg-gray-100"
                                            />
                                        </div>
                                    </div>
                                </AccordionTab>
                            );
                        })}
                    </Accordion>
                )}
            </Dialog>
        </MainLayout>
    );
};

export default Preview; 