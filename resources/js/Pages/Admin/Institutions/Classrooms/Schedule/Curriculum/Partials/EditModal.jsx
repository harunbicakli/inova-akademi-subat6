import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { MultiSelect } from 'primereact/multiselect';
import { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

// Standart topic formatı oluşturan yardımcı fonksiyon
const formatTopic = (topic) => ({
    id: topic.id,
    name: topic.name,
    grade: topic.grade,
    code: topic.code,
    lesson_id: topic.lesson_id
});

export default function EditModal({ visible, onHide, curriculum, onSubmit }) {
    const { topics: rawTopics, uniqueLessons } = usePage().props;
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedTopics, setSelectedTopics] = useState({});
    const [loadingStates, setLoadingStates] = useState({});
    const [searchValues, setSearchValues] = useState({});
    
    // Tüm konuları standart formata çevirelim
    const allTopics = rawTopics.map(formatTopic);

    useEffect(() => {
        if (visible && curriculum) {
            // Mevcut konuları seçili hale getir
            const initialSelectedTopics = {};
            curriculum.topics.forEach(topic => {
                initialSelectedTopics[topic.lesson_id] = topic.topic_ids;
            });
            setSelectedTopics(initialSelectedTopics);
        }
    }, [visible, curriculum]);

    const resetAllStates = () => {
        setActiveIndex(0);
        setSelectedTopics({});
        setLoadingStates({});
        setSearchValues({});
    };

    const handleSubmit = () => {
        const formData = {
            topics: Object.entries(selectedTopics).map(([lesson_id, topic_ids]) => ({
                lesson_id: parseInt(lesson_id),
                topic_ids: topic_ids
            })).filter(topic => topic.topic_ids && topic.topic_ids.length > 0)
        };

        onSubmit(formData, { resetAllStates });
    };

    const getTopicsByLesson = (lessonId) => {
        return allTopics.filter(topic => topic.lesson_id === parseInt(lessonId));
    };

    const handleSearch = (e, lessonId) => {
        setSearchValues(prev => ({
            ...prev,
            [lessonId]: e.target.value
        }));
    };

    const filterTopics = (lessonId) => {
        const searchValue = searchValues[lessonId]?.toLowerCase() || '';
        const topics = getTopicsByLesson(lessonId);
        
        if (!searchValue) return topics;
        
        return topics.filter(topic => 
            topic.name.toLowerCase().includes(searchValue) ||
            topic.code.toLowerCase().includes(searchValue)
        );
    };

    const topicOptionTemplate = (option) => {
        return (
            <div className="flex items-center gap-2">
                <span className="font-medium">{option.code}</span>
                <span className="text-gray-600">-</span>
                <span>{option.name}</span>
                <span className="ml-auto">
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-yellow-900 dark:text-yellow-300">
                        {option.grade}. Sınıf
                    </span>
                </span>
            </div>
        );
    };

    const selectedTopicsTemplate = (options) => {
        if (!options || options.length === 0) return "Konu Seçiniz";

        const selectedOptions = allTopics.filter(topic => options.includes(topic.id));
        return (
            <div className="flex flex-wrap gap-2">
                {selectedOptions.map((option) => (
                    <span key={option.id} className="bg-primary/10 text-primary px-2 py-1 rounded-lg text-sm">
                        {option.code}
                    </span>
                ))}
            </div>
        );
    };

    const footerContent = (
        <div>
            <Button
                label="İptal"
                icon="pi pi-times"
                onClick={() => {
                    onHide();
                    resetAllStates();
                }}
                severity="danger"
                size="small"
                outlined
            />
            <Button
                label="Kaydet"
                icon="pi pi-check"
                onClick={handleSubmit}
                severity="success"
                size="small"
                className="ml-2"
            />
        </div>
    );

    return (
        <Dialog
            header={curriculum?.week_name + " Müfredatını Düzenle"}
            visible={visible}
            onHide={() => {
                onHide();
                resetAllStates();
            }}
            style={{ width: '90vw', maxWidth: '768px' }}
            footer={footerContent}
            modal
            dismissableMask
        >
            <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                {uniqueLessons.map((lesson) => (
                    <TabPanel key={lesson.id} header={lesson.name}>
                        <div className="flex flex-col gap-4">
                            <MultiSelect
                                value={selectedTopics[lesson.id] || []}
                                onChange={(e) => setSelectedTopics(prev => ({
                                    ...prev,
                                    [lesson.id]: e.value
                                }))}
                                options={filterTopics(lesson.id)}
                                optionLabel="name"
                                optionValue="id"
                                filter={false}
                                placeholder="Konuları Seçiniz"
                                itemTemplate={topicOptionTemplate}
                                className="w-full"
                                loading={loadingStates[lesson.id]}
                                panelClassName="max-w-[768px]"
                                display="chip"
                            />
                            {selectedTopics[lesson.id]?.length > 0 && (
                                <div className="flex flex-col gap-2">
                                    <label className="font-medium text-gray-700 dark:text-gray-200">
                                        Seçili Konular
                                    </label>
                                    <div className="flex flex-col gap-2 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                                        {allTopics
                                            .filter(topic => selectedTopics[lesson.id]?.includes(topic.id))
                                            .map(topic => (
                                                <div key={topic.id} className="flex items-center gap-2 bg-white dark:bg-gray-700 p-2 rounded-lg">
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
                                                                setSelectedTopics(prev => ({
                                                                    ...prev,
                                                                    [lesson.id]: prev[lesson.id].filter(id => id !== topic.id)
                                                                }));
                                                            }}
                                                            tooltip="Konuyu Kaldır"
                                                            tooltipOptions={{ position: 'top' }}
                                                        />
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabPanel>
                ))}
            </TabView>
        </Dialog>
    );
} 