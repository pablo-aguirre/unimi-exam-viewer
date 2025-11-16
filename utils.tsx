import type { Subject, ColorInfo } from './types';

// A more vibrant color palette for better visibility
export const colorPalette: ColorInfo[] = [
    { bg: 'bg-blue-200', text: 'text-blue-800', border: 'border-blue-400' },
    { bg: 'bg-green-200', text: 'text-green-800', border: 'border-green-400' },
    { bg: 'bg-yellow-200', text: 'text-yellow-800', border: 'border-yellow-400' },
    { bg: 'bg-pink-200', text: 'text-pink-800', border: 'border-pink-400' },
    { bg: 'bg-cyan-200', text: 'text-cyan-800', border: 'border-cyan-400' },
    { bg: 'bg-red-200', text: 'text-red-800', border: 'border-red-400' },
    { bg: 'bg-teal-200', text: 'text-teal-800', border: 'border-teal-400' },
    { bg: 'bg-orange-200', text: 'text-orange-800', border: 'border-orange-400' },
];

export const generateCourseColorMap = (subjects: Subject[]): Map<string, ColorInfo> => {
    const courseColorMap = new Map<string, ColorInfo>();
    subjects.forEach((subject, index) => {
        const colors = colorPalette[index % colorPalette.length];
        courseColorMap.set(subject.codIns, colors);
    });
    return courseColorMap;
};

// Helper to get a YYYY-MM-DD string key from a Date object, robust against timezone issues.
export const toDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const parseDate = (dateStr: string): Date => {
    const [day, month, year] = dateStr.split('/').map(Number);
    // Use noon to avoid timezone issues where new Date() might shift the day
    return new Date(year, month - 1, day, 12);
};

// Helper function to find the earliest upcoming exam date for a subject
export const getEarliestExamDate = (subject: Subject): Date | null => {
    if (!subject.appelli || subject.appelli.length === 0) {
        return null;
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Compare dates only

    const futureDates = subject.appelli
        .map(appello => parseDate(appello.dataStr))
        .filter(date => date >= now);

    if (futureDates.length === 0) return null;

    return new Date(Math.min(...futureDates.map(date => date.getTime())));
};

// Helper function to find the earliest upcoming registration closing date for a subject
export const getEarliestClosingDate = (subject: Subject): Date | null => {
    if (!subject.appelli || subject.appelli.length === 0) {
        return null;
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const futureClosingDates = subject.appelli
        .map(appello => parseDate(appello.chiusuraStr))
        .filter(date => date >= now);

    if (futureClosingDates.length === 0) return null;

    return new Date(Math.min(...futureClosingDates.map(date => date.getTime())));
};