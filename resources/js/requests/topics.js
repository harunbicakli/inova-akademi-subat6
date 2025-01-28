import axios from 'axios';

export const useTopics = ({ onSuccess, onError } = {}) => {
    const getByLesson = async ({ lesson_id, grade = null }) => {
        try {
            const body = {
                lesson_id
            }
            if(grade !== null){
                body.grade = grade;
            }
            const response = await axios.get(route('admin.topics.by-lesson'), {
                params: body
            });
            onSuccess?.(response.data.message, 'fetch');
            return response.data;
        } catch (error) {
            onError?.(error.response?.data?.message || 'Bir hata oluştu');
            throw error;
        }
    };

    const bulkDestroy = async ({ ids }) => {
        try {
            const response = await axios.post(route('admin.topics.bulk-destroy'), { ids });
            onSuccess?.(response.data.message, 'destroy');
            return response.data;
        } catch (error) {
            onError?.(error.response?.data?.message || 'Bir hata oluştu');
            throw error;
        }
    };

    const bulkToggleActive = async ({ ids, is_active }) => {
        try {
            const response = await axios.post(route('admin.topics.bulk-toggle-active'), {
                ids,
                is_active
            });
            onSuccess?.(response.data.message, 'toggle');
            return response.data;
        } catch (error) {
            onError?.(error.response?.data?.message || 'Bir hata oluştu');
            throw error;
        }
    };

    const reorder = async ({ lesson_id, grade, topic_ids }) => {
        try {
            const response = await axios.post(route('admin.topics.reorder'), {
                lesson_id,
                grade,
                topic_ids
            });
            onSuccess?.(response.data.message, 'reorder');
            return response.data;
        } catch (error) {
            onError?.(error.response?.data?.message || 'Bir hata oluştu');
            throw error;
        }
    };

    return {
        getByLesson,
        bulkDestroy,
        bulkToggleActive,
        reorder
    };
}; 