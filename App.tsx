import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ExamList from './components/ExamList';
import useExams from './hooks/useExams';
import type { Subject } from './types';
import { getEarliestExamDate, getEarliestClosingDate } from './utils';
import { useLanguage } from './contexts/LanguageContext';
import InitialSearch from './components/InitialSearch';

const App: React.FC = () => {
    const [courseCode, setCourseCode] = useState<string>('');
    const { subjects, isLoading, error, courseTitle, loadExams } = useExams();

    const [selectedCourses, setSelectedCourses] = useState<string[]>([]); // Array of codIns
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'courseName', direction: 'asc' });
    const [view, setView] = useState<'list' | 'calendar'>('list');
    const [calendarView, setCalendarView] = useState<'monthly' | 'annual'>('monthly');


    useEffect(() => {
        if (courseCode) {
            loadExams(courseCode);
        }
    }, [courseCode, loadExams]);

    const handleSearch = (newCode: string) => {
        setCourseCode(newCode.trim().toUpperCase());
        setSelectedCourses([]); // Reset filter on new search
        setSortConfig({ key: 'courseName', direction: 'asc' }); // Reset sort on new search
        setView('list'); // Reset view on new search
        setCalendarView('monthly'); // Reset calendar view
    };

    const { language } = useLanguage();

    const displayedSubjects = useMemo(() => {
        let processedSubjects = [...subjects];

        // 1. Filter
        if (selectedCourses.length > 0) {
            processedSubjects = processedSubjects.filter(subject =>
                selectedCourses.includes(subject.codIns)
            );
        }

        // 2. Sort
        processedSubjects.sort((a, b) => {
            const { key, direction } = sortConfig;

            const aName = language === 'en' && a.descrInsEng ? a.descrInsEng : a.descrIns;
            const bName = language === 'en' && b.descrInsEng ? b.descrInsEng : b.descrIns;

            if (key === 'courseName') {
                const compare = aName.localeCompare(bName);
                return direction === 'asc' ? compare : -compare;
            }

            if (key === 'examDate' || key === 'closingDate') {
                const getDate = key === 'examDate' ? getEarliestExamDate : getEarliestClosingDate;
                const dateA = getDate(a);
                const dateB = getDate(b);

                // Logic to push nulls to the end
                if (!dateA && dateB) return 1;
                if (dateA && !dateB) return -1;
                if (!dateA && !dateB) return aName.localeCompare(bName); // both null, sort by name

                // Both dates are valid
                const comparison = dateA!.getTime() - dateB!.getTime();
                if (comparison !== 0) {
                    return direction === 'asc' ? comparison : -comparison;
                }

                // Dates are same, sort by name
                return aName.localeCompare(bName);
            }

            return 0;
        });

        return processedSubjects;
    }, [subjects, selectedCourses, sortConfig, language]);

    return (
        <div className="min-h-screen bg-gray-100 font-sans flex flex-col">
            {courseCode ? (
                <>
                    <Header onSearch={handleSearch} isLoading={isLoading} />
                    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
                        <ExamList
                            isLoading={isLoading}
                            error={error}
                            subjects={subjects} // Pass original subjects to know if there were any results from API
                            displayedSubjects={displayedSubjects}
                            courseTitle={courseTitle}
                            courseCode={courseCode}
                            selectedCourses={selectedCourses}
                            onSelectionChange={setSelectedCourses}
                            sortConfig={sortConfig}
                            onSortChange={setSortConfig}
                            view={view}
                            onViewChange={setView}
                            calendarView={calendarView}
                            onCalendarViewChange={setCalendarView}
                        />
                    </main>
                    <footer className="text-center py-4 text-sm text-gray-500">
                        <p>Data provided by Università degli Studi di Milano. This is an unofficial client.</p>
                    </footer>
                </>
            ) : (
                <main className="flex-grow flex flex-col justify-center items-center px-4">
                    <InitialSearch onSearch={handleSearch} isLoading={isLoading} />
                </main>
            )}
        </div>
    );
};

export default App;
