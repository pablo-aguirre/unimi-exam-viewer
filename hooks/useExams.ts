import { useState, useCallback } from 'react';
import type { Subject } from '../types';
import { fetchExamsByCourseCode } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const useExams = () => {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [courseTitle, setCourseTitle] = useState<string>('');
    const { language } = useLanguage();

    const loadExams = useCallback(async (code: string) => {
        setIsLoading(true);
        setError(null);
        setSubjects([]);
        setCourseTitle('');

        try {
            const data = await fetchExamsByCourseCode(code);

            const firstExam = data[0]?.appelli[0];
            if (firstExam) {
                if (language === 'en' && firstExam.descrCorEng) {
                    setCourseTitle(firstExam.descrCorEng);
                } else {
                    setCourseTitle(firstExam.descrCor || 'Unknown Course');
                }
            } else {
                setCourseTitle('Unknown Course');
            }

            setSubjects(data);

        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unknown error occurred while fetching exam data.');
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [language]);

    return { subjects, isLoading, error, courseTitle, loadExams };
};

export default useExams;
