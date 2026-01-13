import axios from 'axios';
import type { NewsCheckResult, NewsCheckCreate } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const newsCheckAPI = {
    /**
     * Submit content for verification
     */
    async checkNews(data: NewsCheckCreate): Promise<NewsCheckResult> {
        const formData = new FormData();

        if (data.news_text) {
            formData.append('news_text', data.news_text);
        }
        if (data.image) {
            formData.append('image', data.image);
        }
        if (data.audio) {
            formData.append('audio', data.audio);
        }
        if (data.video) {
            formData.append('video', data.video);
        }
        formData.append('include_web_search', String(data.include_web_search ?? true));

        const response = await axios.post(`${API_BASE_URL}/detector/api/news-checks/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },

    /**
     * Get all news checks
     */
    async getAllChecks(): Promise<{ results: NewsCheckResult[] }> {
        const response = await api.get('/detector/api/news-checks/');
        return response.data;
    },

    /**
     * Get specific news check by ID
     */
    async getCheckById(id: number): Promise<NewsCheckResult> {
        const response = await api.get(`/detector/api/news-checks/${id}/`);
        return response.data;
    },

    /**
     * Check API health
     */
    async getStatus(): Promise<{ status: string; service: string; version: string }> {
        const response = await api.get('/detector/api/status/');
        return response.data;
    },
};

export default api;
