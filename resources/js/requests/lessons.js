import axios from 'axios';

export const getLessons = async () => {
    try {
        const response = await axios.get(route('admin.lessons.list'));
        return response.data;
    } catch (error) {
        throw error;
    }
}; 