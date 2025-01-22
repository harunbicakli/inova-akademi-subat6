import { Dialog } from 'primereact/dialog';
import { useForm, usePage, router } from '@inertiajs/react';
import { TabView, TabPanel } from 'primereact/tabview';
import GradeSelect from '@/Components/GradeSelect';
import { Button } from 'primereact/button';
import { classNames } from 'primereact/utils';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function CreateModal({ visible, onHide, onSubmit }) {
    const { weeks: allWeeks, uniqueLessons } = usePage().props;
    
    const [activeTab, setActiveTab] = useState(0);
    const [topicsMap, setTopicsMap] = useState({}); // Her ders için ayrı topic listesi
    const [loadingStates, setLoadingStates] = useState({}); // Her ders için loading state

    // Sadece müfredatı olmayan haftaları filtrele
    const availableWeeks = allWeeks.filter(week => !week.has_curriculum);

    const { data, setData, post, processing, errors, reset } = useForm({
        week_number: '',
        topics: uniqueLessons.map(lesson => ({
            lesson_id: lesson.id,
            grade: [],
            topic_ids: []
        }))
    });

    const fetchTopics = async (lessonId, grades) => {
        if (!grades || grades.length === 0) {
            setTopicsMap(prev => ({
                ...prev,
                [lessonId]: []
            }));
            return;
        }

        try {
            setLoadingStates(prev => ({
                ...prev,
                [lessonId]: true
            }));

            const response = await axios.post(route('admin.topics.list'), {
                grades: grades,
                lesson_id: lessonId
            });

            if (response.data.success) {
                setTopicsMap(prev => ({
                    ...prev,
                    [lessonId]: response.data.data
                }));
            }
        } catch (error) {
            console.error('Konular yüklenirken hata oluştu:', error);
            toast.error('Konular yüklenirken bir hata oluştu');
            setTopicsMap(prev => ({
                ...prev,
                [lessonId]: []
            }));
        } finally {
            setLoadingStates(prev => ({
                ...prev,
                [lessonId]: false
            }));
        }
    };
    const resetAllStates = () => {
        reset();
        setActiveTab(0);
        setTopicsMap({});
        setLoadingStates({});
        setData({
            week_number: '',
            topics: uniqueLessons.map(lesson => ({
                lesson_id: lesson.id,
                grade: [],
                topic_ids: []
            }))
        });
    }
    useEffect(() => {
        resetAllStates();
    }, [visible]);
    const handleGradeChange = (grades, index) => {
        const updatedTopics = [...data.topics];
        updatedTopics[index].grade = grades;
        updatedTopics[index].topic_ids = []; // Sınıf değiştiğinde seçili konuları sıfırla
        setData('topics', updatedTopics);

        // Sınıf değiştiğinde otomatik olarak konuları yükle
        const lessonId = uniqueLessons[index].id;
        fetchTopics(lessonId, grades);
    };

    const handleTopicChange = (topicIds, index) => {
        const updatedTopics = [...data.topics];
        updatedTopics[index].topic_ids = topicIds;
        setData('topics', updatedTopics);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Boş topic_ids olan dersleri filtrele
        const filteredTopics = data.topics.filter(topic => topic.topic_ids.length > 0);
        
        onSubmit({
            ...data,
            topics: filteredTopics
        }, {
            resetAllStates
        });
    };

    const footer = (
        <div className="flex gap-2 justify-end">
            <Button
                label="İptal"
                icon="pi pi-times"
                onClick={onHide}
                severity="secondary"
                size="small"
            />
            <Button
                label="Kaydet"
                icon="pi pi-check"
                onClick={handleSubmit}
                loading={processing}
                size="small"
            />
        </div>
    );

    return (
        <Dialog
            header="Yeni Hafta Ekle"
            visible={visible}
            onHide={onHide}
            footer={footer}
            className="w-3/4"
            maximizable
            modal
            dismissableMask
        >
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label htmlFor="week_number" className="font-medium text-gray-700 dark:text-gray-200">
                        Hafta
                    </label>
                    <Dropdown
                        id="week_number"
                        value={data.week_number}
                        options={availableWeeks}
                        onChange={(e) => setData('week_number', e.value)}
                        optionLabel="formatted"
                        optionValue="week_number"
                        placeholder="Hafta Seçiniz"
                        className={classNames({ 'p-invalid': errors.week_number })}
                        itemTemplate={(option) => (
                            <div className="flex flex-col">
                                <span className="font-medium">{option.week_number}. Hafta</span>
                                <span className="text-sm text-gray-500">{option.start_date} - {option.end_date}</span>
                            </div>
                        )}
                        valueTemplate={(option) => {
                            if (!option) return <span className="text-gray-400">Hafta Seçiniz</span>;
                            return (
                                <div className="flex flex-col">
                                    <span className="font-medium">{option.week_number}. Hafta</span>
                                    <span className="text-sm text-gray-500">{option.start_date} - {option.end_date}</span>
                                </div>
                            );
                        }}
                    />
                    {errors.week_number && (
                        <small className="text-red-500">{errors.week_number}</small>
                    )}
                </div>

                {data.week_number && (
                    <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)}>
                        {uniqueLessons.map((lesson, index) => (
                            <TabPanel key={lesson.id} header={lesson.name} className="p-0" contentClassName="p-0">
                                <div className="flex flex-col gap-4 p-4">
                                    <div className="flex flex-col gap-2">
                                        <label className="font-medium text-gray-700 dark:text-gray-200">
                                            Sınıf Seçimi
                                        </label>
                                        <GradeSelect
                                            value={data.topics[index].grade}
                                            onChange={(e) => handleGradeChange(e.value, index)}
                                            error={errors.topics?.[index]?.grade}
                                            multiple={true}
                                            hideLabel
                                        />
                                        {errors.topics?.[index]?.grade && (
                                            <small className="text-red-500">{errors.topics[index].grade}</small>
                                        )}
                                    </div>

                                    {data.topics[index].grade.length > 0 && (
                                        <div className="flex flex-col gap-2">
                                            <label className="font-medium text-gray-700 dark:text-gray-200">
                                                Konular
                                            </label>
                                            <MultiSelect
                                                value={data.topics[index].topic_ids}
                                                options={topicsMap[lesson.id] || []}
                                                filter
                                                onChange={(e) => handleTopicChange(e.value, index)}
                                                optionLabel="name"
                                                itemTemplate={(option) => (
                                                    <div className="flex items-center gap-2">
                                                        <span>{option.name}</span>
                                                        <span className="text-gray-500">{option.code}</span>
                                                        <span className="text-gray-500">{option.grade}. Sınıf</span>
                                                    </div>
                                                )}
                                                filterBy="filter"
                                                optionValue="id"
                                                placeholder={loadingStates[lesson.id] ? "Konular yükleniyor..." : "Konuları Seçiniz"}
                                                className={classNames({ 'p-invalid': errors.topics?.[index]?.topic_ids })}
                                                display="chip"
                                                loading={loadingStates[lesson.id]}
                                            />
                                            {errors.topics?.[index]?.topic_ids && (
                                                <small className="text-red-500">{errors.topics[index].topic_ids}</small>
                                            )}

                                            {/* Seçilen Konuların Listesi */}
                                            {data.topics[index].topic_ids.length > 0 && (
                                                <div className="flex flex-col gap-2">
                                                    <label className="font-medium text-gray-700 dark:text-gray-200">
                                                        Seçili Konular
                                                    </label>
                                                    <div className="flex flex-col gap-2 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                                                        {data.topics[index].topic_ids.map(topicId => {
                                                            const topic = (topicsMap[lesson.id] || []).find(t => t.id === topicId);
                                                            if (!topic) return null;
                                                            
                                                            return (
                                                                <div 
                                                                    key={topic.id} 
                                                                    className="flex items-center gap-2 bg-white dark:bg-gray-700 p-2 rounded-lg"
                                                                >
                                                                    <span className="font-medium">{topic.code}</span>
                                                                    <span className="text-gray-600 dark:text-gray-400">-</span>
                                                                    <span>{topic.name}</span>
                                                                    <span className="ml-auto flex items-center gap-2">
                                                                        <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-yellow-900 dark:text-yellow-300">
                                                                            {topic.grade}. Sınıf
                                                                        </span>
                                                                        <Button
                                                                            icon="pi pi-times"
                                                                            rounded
                                                                            text
                                                                            severity="danger"
                                                                            size="small"
                                                                            onClick={() => {
                                                                                const newTopicIds = data.topics[index].topic_ids.filter(id => id !== topic.id);
                                                                                handleTopicChange(newTopicIds, index);
                                                                            }}
                                                                            tooltip="Konuyu Kaldır"
                                                                            tooltipOptions={{ position: 'top' }}
                                                                        />
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </TabPanel>
                        ))}
                    </TabView>
                )}
            </div>
        </Dialog>
    );
} 