import { Dialog } from 'primereact/dialog';
import { TabView, TabPanel } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { usePage,WhenVisible } from '@inertiajs/react';
import LoadingSpinner from '@/Components/LoadingSpinner';

export default function ShowModal({ visible, onHide, curriculum }) {
    const { topics: allTopics } = usePage().props;

    const footer = (
        <div className="flex gap-2 justify-end">
            <Button
                label="Kapat"
                icon="pi pi-times"
                onClick={onHide}
                severity="secondary"
                size="small"
            />
        </div>
    );

    return (
        <Dialog
            header={curriculum?.week_name}
            visible={visible}
            onHide={onHide}
            footer={footer}
            className="w-3/4"
            maximizable
            modal
            dismissableMask
        >
            <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                        <Tag value={`${curriculum?.lesson_count} Ders`} severity="info" />
                        <Tag value={`${curriculum?.topic_count} Konu`} severity="success" />
                    </div>

                    <TabView className="p-0">
                        {curriculum?.topics.map((topic) => (
                            <TabPanel key={topic.id} header={topic.lesson.name} className="p-0" contentClassName="p-0">
                                <div className="flex flex-col gap-4 p-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">{topic.lesson.code}</span>
                                        <Tag 
                                            value={topic.lesson.grade.map(g => `${g}. Sınıf`).join(', ')} 
                                            severity="warning" 
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <h3 className="text-lg font-medium">Seçilen Konular ({topic.topic_ids.length})</h3>
                                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                                            <div className="grid grid-cols-1 gap-2">
                                                {topic.topic_ids.map((topicId) => {
                                                    const topicItem = allTopics.find(t => t.id === topicId);
                                                    if (!topicItem) return null;
                                                    
                                                    return (
                                                        <div 
                                                            key={topicItem.id} 
                                                            className="flex items-center justify-between bg-white dark:bg-gray-700 p-2 rounded-lg shadow-sm"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <Tag value={topicItem.code} severity="info" />
                                                                <span className="font-medium">{topicItem.name}</span>
                                                            </div>
                                                            <Tag value={`${topicItem.grade}. Sınıf`} severity="warning" />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </TabPanel>
                        ))}
                    </TabView>
                </div>
        </Dialog>
    );
} 