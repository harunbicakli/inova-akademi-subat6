import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Stepper } from 'primereact/stepper';
import { StepperPanel } from 'primereact/stepperpanel';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { classNames } from 'primereact/utils';
import LessonSelect from '@/Components/LessonSelect';
import OpticalPaperPreview from '@/Components/OpticalPaperPreview';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';

export default function StepperFieldSelector({ areas, onChange, errors, paper_details, isValid, setIsValid }) {
    const stepperRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [validationErrors, setValidationErrors] = useState({});
    const [completedSteps, setCompletedSteps] = useState(new Set());
    const [showPreview, setShowPreview] = useState(true);

    // Sadece lesson ve number alanlarını filtrele ve sırala
    const filteredAreas = areas.filter(area => area.name === 'lesson' || area.name === 'number')
        .sort((a, b) => a.order - b.order);

    const numberTypes = [
        { label: 'Kimlik Numarası', value: 'identity_number' },
        { label: 'Öğrenci Numarası', value: 'student_number' },
        { label: 'Kurum Kodu', value: 'institution_number' },
        { label: 'Telefon Numarası', value: 'phone' }
    ];

    // Her alan değiştiğinde validasyon kontrolü yap
    useEffect(() => {
        if (activeIndex == filteredAreas.length - 1) {
            setIsValid(true);
        }
        validateStep(activeIndex);

    }, [areas, activeIndex]);

    const validateStep = (index) => {
        const field = filteredAreas[index];
        const newErrors = { ...validationErrors };

        if (field.name === 'lesson') {
            if (!field.lesson_id) {
                newErrors[`step_${index}`] = 'Lütfen bir ders seçiniz';
                setCompletedSteps(prev => {
                    const next = new Set(prev);
                    next.delete(index);
                    return next;
                });
                setIsValid(false);
            } else {
                delete newErrors[`step_${index}`];
                setCompletedSteps(prev => {
                    const next = new Set(prev);
                    next.add(index);
                    return next;
                });
            }
        } else if (field.name === 'number') {
            if (!field.selected_type) {
                newErrors[`step_${index}`] = 'Lütfen bir alan tipi seçiniz';
                setCompletedSteps(prev => {
                    const next = new Set(prev);
                    next.delete(index);
                    return next;
                });
                setIsValid(false);
            } else {
                delete newErrors[`step_${index}`];
                setCompletedSteps(prev => {
                    const next = new Set(prev);
                    next.add(index);
                    return next;
                });
            }
        }

        setValidationErrors(newErrors);
        return !newErrors[`step_${index}`];
    };

    const canProceed = (currentIndex) => {
        return completedSteps.has(currentIndex);
    };

    const handleStepChange = (index) => {
        if (index > activeIndex) {
            // İleri giderken validasyon yap
            if (!canProceed(activeIndex)) {
                validateStep(activeIndex);
                return false;
            }
        }
        setActiveIndex(index);
        return true;
    };

    const handleLessonChange = (value, index) => {
        const field = filteredAreas[index];
        const updatedAreas = [...areas];
        const targetIndex = areas.findIndex(area => area.order === field.order);
        if (targetIndex !== -1) {
            updatedAreas[targetIndex] = {
                ...updatedAreas[targetIndex],
                lesson_id: value
            };
            onChange(updatedAreas);
        }
    };

    const handleNumberTypeChange = (value, index) => {
        const field = filteredAreas[index];
        const updatedAreas = [...areas];
        const targetIndex = areas.findIndex(area => area.order === field.order);
        if (targetIndex !== -1) {
            updatedAreas[targetIndex] = {
                ...updatedAreas[targetIndex],
                selected_type: value
            };
            onChange(updatedAreas);
        }
    };

    const handleNext = (index) => {
        if (canProceed(index)) {
            stepperRef.current.nextCallback();
            setActiveIndex(index + 1);
        } else {
            validateStep(index);
        }
    };

    const handlePrev = (index) => {
        stepperRef.current.prevCallback();
        setActiveIndex(index - 1);
    };

    const renderFieldSelection = (field, index) => {
        if (field.name === 'lesson') {
            return (
                <div className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold">Ders Seçimi</h2>
                    <div className="space-y-4">
                        <LessonSelect
                            value={field.lesson_id}
                            onChange={(e) => handleLessonChange(e.value, index)}
                            error={errors[`areas.${index}.lesson_id`]}
                            hideLabel={true}
                        />
                    </div>
                </div>
            );
        } else if (field.name === 'number') {
            return (
                <div className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold">Alan Tipi Seçimi</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Mevcut Alan: {field.original_name}
                    </p>
                    <div className="space-y-4">
                        <Dropdown
                            value={field.selected_type}
                            onChange={(e) => handleNumberTypeChange(e.value, index)}
                            options={numberTypes}
                            placeholder="Alan tipini seçin"
                            className={classNames('w-full', { 'p-invalid': errors[`areas.${index}.selected_type`] })}
                        />
                    </div>
                </div>
            );
        }
    };
    const progressValue = useMemo(() => {
        if (activeIndex == 0) return 0;
        if (activeIndex + 1 == filteredAreas.length) return 100;
        return (activeIndex / filteredAreas.length * 100).toFixed();
    }, [activeIndex, filteredAreas]);
    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between">
                <div>
                    <h2 className="text-xl font-semibold">Alan Eşleştirme</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Alanları eşleştirin ve formu tamamlayın.
                    </p>
                </div>
                <div className='flex gap-2'>
                    <Button
                        icon={showPreview ? "pi pi-eye-slash" : "pi pi-eye"}
                        onClick={() => setShowPreview(!showPreview)}
                        severity="success"
                        size="small"
                        tooltipOptions={{ position: 'top' }}
                        type='button'
                        tooltip={showPreview ? "Önizlemeyi Gizle" : "Önizlemeyi Göster"}
                    />
                </div>
            </div>
            <div className={classNames(
                "grid gap-4",
                {
                    'grid-cols-1 lg:grid-cols-2': showPreview,
                    'grid-cols-1': !showPreview
                }
            )}>
                <div>
                    <Stepper ref={stepperRef} onSelect={handleStepChange} linear headerPosition='bottom'>
                        {filteredAreas.map((field, index) => (
                            <StepperPanel
                                key={`${field.name}-${field.order}`}
                                header={`${index + 1}. ${field.name === 'lesson' ? 'Ders' : 'Sayı'} Alanı ${field.name === 'number' ? `(${field.original_name})` : ''}`}
                                className={classNames({ 'p-invalid': validationErrors[`step_${index}`] })}
                            >
                                <div className="flex flex-col gap-6 p-4">
                                    {renderFieldSelection(field, index)}
                                    {validationErrors[`step_${index}`] && (
                                        <Message
                                            severity="error"
                                            text={validationErrors[`step_${index}`]}
                                        />
                                    )}
                                    <div className="flex justify-between">
                                        <Button
                                            label="Geri"
                                            icon="pi pi-arrow-left"
                                            severity="secondary"
                                            type='button'
                                            size='small'
                                            onClick={() => handlePrev(index)}
                                            disabled={index === 0}
                                        />
                                        {index < filteredAreas.length - 1 && (
                                            <Button
                                                label="İleri"
                                                icon="pi pi-arrow-right"
                                                iconPos="right"
                                                type='button'
                                                size='small'
                                                onClick={() => handleNext(index)}
                                                disabled={!canProceed(index)}
                                            />
                                        )}
                                    </div>
                                </div>
                            </StepperPanel>
                        ))}
                    </Stepper>
                    {progressValue > 0 && <ProgressBar value={progressValue} />}
                </div>
                <div className={classNames(
                    "border-2 border-dashed surface-border border-round surface-ground overflow-scroll",
                    {
                        'opacity-100 max-h-[600px]': showPreview,
                        'opacity-0 max-h-0 overflow-hidden': !showPreview
                    }
                )}>
                    <OpticalPaperPreview
                        paper_details={paper_details}
                        areas={[filteredAreas[activeIndex]]}
                        hideControls={true}
                        initialScale={8}
                    />
                </div>
            </div>
        </div>
    );
} 