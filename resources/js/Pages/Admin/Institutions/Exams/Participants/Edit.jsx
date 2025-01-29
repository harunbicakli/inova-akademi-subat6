import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { confirmDialog } from 'primereact/confirmdialog';
import toast from 'react-hot-toast';

export default function Edit({ institution, exam, participant }) {
    const [loading, setLoading] = useState(false);
    const [answers, setAnswers] = useState(
        exam.exam_schema.details.map(detail => {
            const lessonNet = participant.rankings?.lesson_nets?.find(
                net => net.lesson_id === detail.lesson.id
            ) || {
                correct_count: 0,
                wrong_count: 0,
                empty_count: detail.question_count
            };
            
            return {
                lesson_id: detail.lesson.id,
                correct_count: lessonNet.correct_count,
                wrong_count: lessonNet.wrong_count,
                empty_count: lessonNet.empty_count,
            };
        })
    );

    const calculateNet = (correct, wrong) => {
        return (correct - (wrong / 4)).toFixed(2);
    };

    const getTotalAnswers = () => {
        const total = answers.reduce((acc, answer) => ({
            correct: acc.correct + answer.correct_count,
            wrong: acc.wrong + answer.wrong_count,
            empty: acc.empty + answer.empty_count
        }), { correct: 0, wrong: 0, empty: 0 });

        return {
            ...total,
            net: calculateNet(total.correct, total.wrong)
        };
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Cevap sayılarının doğruluğunu kontrol et
        const hasErrors = answers.some(answer => {
            const schemaDetail = exam.exam_schema.details.find(
                detail => detail.lesson.id === answer.lesson_id
            );
            const total = answer.correct_count + answer.wrong_count + answer.empty_count;
            return total !== schemaDetail.question_count;
        });

        if (hasErrors) {
            toast.error('Toplam cevap sayıları, soru sayıları ile eşleşmiyor!');
            return;
        }

        confirmDialog({
            message: 'Katılımcı bilgilerini güncellemek istediğinize emin misiniz?',
            header: 'Güncelleme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet',
            rejectLabel: 'Hayır',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                setLoading(true);
                router.put(
                    route('admin.institutions.exams.participants.update', [institution.id, exam.id, participant.id]),
                    {
                        answers: answers
                    },
                    {
                        onSuccess: () => {
                            setLoading(false);
                            toast.success('Katılımcı bilgileri başarıyla güncellendi');
                        },
                        onError: () => setLoading(false)
                    }
                );
            }
        });
    };

    const handleAnswerChange = (lessonId, field, value) => {
        setAnswers(prevAnswers => {
            return prevAnswers.map(answer => {
                if (answer.lesson_id === lessonId) {
                    const schemaDetail = exam.exam_schema.details.find(
                        detail => detail.lesson.id === lessonId
                    );
                    const newAnswer = { ...answer, [field]: value };
                    
                    // Diğer alanları otomatik hesapla
                    const total = schemaDetail.question_count;
                    if (field === 'correct_count' || field === 'wrong_count') {
                        const sum = newAnswer.correct_count + newAnswer.wrong_count;
                        if (sum <= total) {
                            newAnswer.empty_count = total - sum;
                        }
                    }
                    
                    return newAnswer;
                }
                return answer;
            });
        });
    };

    return (
        <MainLayout>
            <Head title={`${exam.name} - Katılımcı Düzenle`} />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {exam.name} - Katılımcı Düzenle
                    </h1>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                        {participant.student.name} isimli öğrencinin sınav bilgilerini düzenleyebilirsiniz.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        {/* Ders Bazlı Cevap Girişi */}
                        <div className="flex flex-col gap-4">
                            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                                Ders Bazlı Cevaplar
                            </h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {exam.exam_schema.details.map((detail) => (
                                    <Card key={detail.lesson.id} className="shadow-sm">
                                        <div className="flex flex-col gap-4">
                                            <h3 className="text-base font-medium border-b pb-2">
                                                {detail.lesson.name}
                                                <span className="text-sm text-gray-500 ml-2">
                                                    ({detail.question_count} Soru)
                                                </span>
                                            </h3>
                                            <div className="flex flex-col gap-4">
                                                <div className="flex flex-col gap-2">
                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                                        Doğru Sayısı
                                                    </label>
                                                    <InputNumber
                                                        value={answers.find(a => a.lesson_id === detail.lesson.id)?.correct_count}
                                                        onValueChange={(e) => handleAnswerChange(detail.lesson.id, 'correct_count', e.value)}
                                                        min={0}
                                                        max={detail.question_count}
                                                        showButtons
                                                        className="w-full"
                                                        size="small"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                                        Yanlış Sayısı
                                                    </label>
                                                    <InputNumber
                                                        value={answers.find(a => a.lesson_id === detail.lesson.id)?.wrong_count}
                                                        onValueChange={(e) => handleAnswerChange(detail.lesson.id, 'wrong_count', e.value)}
                                                        min={0}
                                                        max={detail.question_count}
                                                        showButtons
                                                        className="w-full"
                                                        size="small"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                                        Boş Sayısı
                                                    </label>
                                                    <InputNumber
                                                        value={answers.find(a => a.lesson_id === detail.lesson.id)?.empty_count}
                                                        disabled
                                                        className="w-full"
                                                        size="small"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                                        Net
                                                    </label>
                                                    <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                                                        {calculateNet(
                                                            answers.find(a => a.lesson_id === detail.lesson.id)?.correct_count || 0,
                                                            answers.find(a => a.lesson_id === detail.lesson.id)?.wrong_count || 0
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            {/* Toplam Sonuçlar */}
                            <Card className="mt-6">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            Toplam Doğru
                                        </span>
                                        <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                                            {getTotalAnswers().correct}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            Toplam Yanlış
                                        </span>
                                        <span className="text-lg font-semibold text-red-600 dark:text-red-400">
                                            {getTotalAnswers().wrong}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            Toplam Boş
                                        </span>
                                        <span className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                                            {getTotalAnswers().empty}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            Toplam Net
                                        </span>
                                        <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                                            {getTotalAnswers().net}
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Form Butonları */}
                        <div className="flex justify-end gap-3">
                            <Link href={route('admin.institutions.exams.participants.index', [institution.id, exam.id])}>
                                <Button
                                    type="button"
                                    label="İptal"
                                    severity="secondary"
                                    outlined
                                    size="small"
                                />
                            </Link>
                            <Button
                                type="submit"
                                label="Güncelle"
                                icon="pi pi-check"
                                loading={loading}
                                size="small"
                            />
                        </div>
                    </form>
                </Card>
            </div>
        </MainLayout>
    );
} 