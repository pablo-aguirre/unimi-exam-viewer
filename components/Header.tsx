import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import { courseList, CourseInfo } from '../data/courses';

interface HeaderProps {
    onSearch: (code: string) => void;
    isLoading: boolean;
}

const Header: React.FC<HeaderProps> = ({ onSearch, isLoading }) => {
    const [inputValue, setInputValue] = useState<string>('');
    const [suggestions, setSuggestions] = useState<CourseInfo[]>([]);
    const { t } = useLanguage();
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setSuggestions([]);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        if (value.trim().length > 1) {
            const filtered = courseList.filter(course =>
                course.name.toLowerCase().includes(value.toLowerCase()) ||
                `[${course.code.toLowerCase()}]`.includes(value.toLowerCase())
            );
            setSuggestions(filtered);
        } else {
            setSuggestions([]);
        }
    };

    const handleSuggestionClick = (course: CourseInfo) => {
        onSearch(course.code);
        setSuggestions([]);
        setInputValue('');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading || !inputValue.trim()) return;

        const searchTerm = inputValue.trim();

        const foundCourse = courseList.find(c =>
            c.name.toLowerCase() === searchTerm.toLowerCase() ||
            c.code.toLowerCase() === searchTerm.toLowerCase()
        );

        const codeToSearch = foundCourse ? foundCourse.code : searchTerm;

        setSuggestions([]);
        onSearch(codeToSearch);
        setInputValue('');
    };

    return (
        <header className="bg-white shadow-md sticky top-0 z-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight">
                        <span className="text-blue-600">UniMi</span> {t('appName').replace('UniMi ', '')}
                    </h1>
                    <div className="w-full sm:w-auto flex items-center justify-center sm:justify-end gap-3">
                        <LanguageSwitcher />
                        <div ref={searchContainerRef} className="relative flex-grow sm:flex-grow-0 w-full sm:w-auto">
                            <form onSubmit={handleSearch} className="flex items-center">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={handleInputChange}
                                    placeholder={t('searchPlaceholder')}
                                    className="px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64 transition-all duration-300"
                                    aria-label="Course code"
                                    autoComplete="off"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-r-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 disabled:bg-blue-300"
                                    disabled={isLoading}
                                >
                                    {isLoading ? t('loading') : t('search')}
                                </button>
                            </form>
                            {suggestions.length > 0 && (
                                <ul className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-80 overflow-y-auto text-left">
                                    {suggestions.map(course => (
                                        <li
                                            key={course.code}
                                            onClick={() => handleSuggestionClick(course)}
                                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
                                            role="option"
                                            aria-selected="false"
                                        >
                                            <span className="font-semibold text-gray-800 block text-sm">{course.name}</span>
                                            <span className="text-xs text-blue-600 font-mono">[{course.code}]</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;