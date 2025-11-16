import type { Subject } from '../types';

const API_BASE_URL = '/api/';

export const fetchExamsByCourseCode = async (code: string): Promise<Subject[]> => {
    const apiUrl = `${API_BASE_URL}${code}`;

    const response = await fetch(apiUrl);

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`No exam data found for course code "${code}". The code might be incorrect.`);
        }
        throw new Error(`Failed to fetch data from the server. Status: ${response.status}`);
    }

    const data = await response.json();

    if (!data || !Array.isArray(data) || data.length === 0) {
        throw new Error(`No exam data found for course code "${code}". Please check the code and try again.`);
    }

    return data as Subject[];
};
