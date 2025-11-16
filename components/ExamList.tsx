import React, { useState, useMemo, useEffect } from 'react';
import type { Subject, CalendarEvent, Appello, ColorInfo } from '../types';
import Spinner from './Spinner';
import ErrorMessage from './ErrorMessage';
import CourseCard from './CourseCard';
import FilterControls from './FilterControls';
import CalendarView from './CalendarView';
import AnnualView from './AnnualView';
import DayDetailsView from './DayDetailsView';
import ExamDetailModal from './ExamDetailModal';
import { generateCourseColorMap, parseDate, toDateKey } from '../utils';
import { useLanguage } from '../contexts/LanguageContext';

type ViewType = 'list' | 'calendar';
type CalendarViewType = 'monthly' | 'annual';
type SortConfig = { key: string; direction: 'asc' | 'desc' };

interface ExamListProps {
    isLoading: boolean;
    error: string | null;
    subjects: Subject[]; // Original unfiltered/unsorted list
    displayedSubjects: Subject[]; // Filtered and sorted list
    courseTitle: string;
    courseCode: string;
    selectedCourses: string[];
    onSelectionChange: (codes: string[]) => void;
    sortConfig: SortConfig;
    onSortChange: (config: SortConfig) => void;
    view: ViewType;
    onViewChange: (view: ViewType) => void;
    calendarView: CalendarViewType;
    onCalendarViewChange: (view: CalendarViewType) => void;
}

const ListIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
);

const CalendarIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const ExamList: React.FC<ExamListProps> = ({
                                               isLoading,
                                               error,
                                               subjects,
                                               displayedSubjects,
                                               courseTitle,
                                               courseCode,
                                               selectedCourses,
                                               onSelectionChange,
                                               sortConfig,
                                               onSortChange,
                                               view,
                                               onViewChange,
                                               calendarView,
                                               onCalendarViewChange
                                           }) => {
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [selectedExam, setSelectedExam] = useState<{exam: Appello, color: ColorInfo, subjectName: string} | null>(null);
    const { language, t } = useLanguage();

    const MAIN_VIEWS = [
        { key: 'list' as ViewType, label: t('viewList'), icon: ListIcon },
        { key: 'calendar' as ViewType, label: t('viewCalendar'), icon: CalendarIcon },
    ];

    const CALENDAR_SUB_VIEWS: { key: CalendarViewType, label: string }[] = [
        { key: 'monthly', label: t('viewMonthly') },
        { key: 'annual', label: t('viewAnnual') },
    ];

    useEffect(() => {
        setSelectedDay(null);
        setSelectedExam(null);
    }, [view, calendarView]);

    const { eventsByDate } = useMemo(() => {
        const colorMap = generateCourseColorMap(displayedSubjects);
        const eventMap = new Map<string, CalendarEvent[]>();

        displayedSubjects.forEach(subject => {
            const color = colorMap.get(subject.codIns);
            if (!color) return;

            const subjectName = language === 'en' && subject.descrInsEng ? subject.descrInsEng : subject.descrIns;

            subject.appelli.forEach(exam => {
                const date = parseDate(exam.dataStr);
                const key = toDateKey(date);
                if (!eventMap.has(key)) {
                    eventMap.set(key, []);
                }
                eventMap.get(key)!.push({
                    subjectName: subjectName,
                    exam,
                    color,
                });
            });
        });
        return { eventsByDate: eventMap };
    }, [displayedSubjects, language]);

    const handleDayClick = (date: Date) => {
        if (selectedDay && toDateKey(date) === toDateKey(selectedDay)) {
            setSelectedDay(null);
        } else {
            setSelectedDay(date);
        }
        setSelectedExam(null);
    };

    const handleExamClick = (exam: Appello, color: ColorInfo, subjectName: string) => {
        setSelectedExam({ exam, color, subjectName });
        setSelectedDay(null);
    };

    const handleCloseDetails = () => {
        setSelectedDay(null);
        setSelectedExam(null);
    };

    if (isLoading) {
        return <Spinner />;
    }

    if (error) {
        return <ErrorMessage message={error} />;
    }

    const hasSubjectsFromApi = subjects.length > 0;

    if (!hasSubjectsFromApi) {
        return (
            <div className="text-center py-10 bg-white rounded-lg shadow-md">
                <h3 className="text-xl font-semibold text-gray-700">{t('noSubjectsFoundTitle')}</h3>
                <p className="text-gray-500 mt-2">{t('noSubjectsFoundBody')}</p>
            </div>
        );
    }

    const renderContent = () => {
        if (view === 'list') {
            return (
                <>
                    {displayedSubjects.length > 0 ? (
                        <div>
                            {displayedSubjects.map((subject) => (
                                <CourseCard key={subject.codIns} subject={subject} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-white rounded-lg shadow-md">
                            <h3 className="text-xl font-semibold text-gray-700">{t('noCoursesMatchTitle')}</h3>
                            <p className="text-gray-500 mt-2">{t('noCoursesMatchBody')}</p>
                        </div>
                    )}
                </>
            );
        }

        if (view === 'calendar') {
            switch (calendarView) {
                case 'monthly':
                    return <CalendarView subjects={displayedSubjects} onExamClick={handleExamClick} />;
                case 'annual':
                    return <AnnualView subjects={displayedSubjects} onDayClick={handleDayClick} selectedDay={selectedDay} />;
                default:
                    return null;
            }
        }

        return null;
    };

    const eventsForSelectedDay = selectedDay ? eventsByDate.get(toDateKey(selectedDay)) || [] : [];

    return (
        <>
            {courseTitle && (
                <div className="mb-6 pb-2 border-b-2 border-blue-200">
                    <h2 className="text-xl font-semibold text-gray-700">
                        {t('showingExamsFor')}: <span className="font-bold text-blue-800">{courseTitle} ({courseCode})</span>
                    </h2>
                </div>
            )}

            <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex flex-col md:flex-row items-center gap-4 justify-between">
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto flex-grow">
                    <div className="inline-flex rounded-md shadow-sm" role="group">
                        {MAIN_VIEWS.map((v, index) => (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => onViewChange(v.key)}
                                aria-label={`Show ${v.label} view`}
                                title={`${v.label} view`}
                                className={`p-3 text-sm font-semibold transition-colors duration-200 border border-gray-300 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none
                    ${view === v.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}
                    ${index === 0 ? 'rounded-l-lg' : ''}
                    ${index === MAIN_VIEWS.length - 1 ? 'rounded-r-lg' : ''}
                    ${index > 0 ? 'border-l-0' : ''}
                  `}
                            >
                                <v.icon />
                            </button>
                        ))}
                    </div>
                    <div className="w-full sm:w-auto flex-grow">
                        <FilterControls
                            allCourses={subjects}
                            selectedCourses={selectedCourses}
                            onSelectionChange={onSelectionChange}
                            sortConfig={sortConfig}
                            onSortChange={onSortChange}
                            showSort={view === 'list'}
                        />
                    </div>
                </div>

                {view === 'calendar' && (
                    <div className="inline-flex rounded-md shadow-sm" role="group">
                        {CALENDAR_SUB_VIEWS.map((v, index) => (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => onCalendarViewChange(v.key)}
                                className={`px-4 sm:px-6 py-2 text-sm font-semibold transition-colors duration-200 border border-gray-300 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none
                  ${calendarView === v.key ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}
                  ${index === 0 ? 'rounded-l-lg' : ''}
                  ${index === CALENDAR_SUB_VIEWS.length - 1 ? 'rounded-r-lg' : ''}
                  ${index > 0 ? 'border-l-0' : ''}
                `}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {selectedDay && eventsForSelectedDay.length > 0 && view === 'calendar' && calendarView === 'annual' && (
                <DayDetailsView
                    selectedDate={selectedDay}
                    events={eventsForSelectedDay}
                    onClose={handleCloseDetails}
                />
            )}

            {selectedExam && (
                <ExamDetailModal
                    exam={selectedExam.exam}
                    color={selectedExam.color}
                    subjectName={selectedExam.subjectName}
                    onClose={handleCloseDetails}
                />
            )}

            {renderContent()}
        </>
    );
};

export default ExamList;