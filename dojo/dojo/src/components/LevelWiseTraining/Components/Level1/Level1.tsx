import { useNavigate } from 'react-router-dom';

import { useEffect, useState } from 'react';
import Nav from '../../../HomeNav/nav';

interface Lesson {
    id: number;
    skill_training: number;
    day: number;
    day_name: string;
    title: string;
    description?: string;
    details?: string;
    question_paper_id?: number;
}

interface DayData {
    day: string;
    day_name: string;
    lessons: Lesson[];
}

interface GroupedLessons {
    [key: string]: DayData;
}

const Level1 = () => {
    const navigate = useNavigate();
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [levelName, setLevelName] = useState('Training Details');

    useEffect(() => {
        const fetchLessons = async () => {
            try {
                const response = await fetch(`http://127.0.0.1:8000/subtopics-day/`);
                if (!response.ok) throw new Error('Network response was not ok');

                const jsonData = await response.json();
                if (jsonData.length > 0) {
                    const firstLesson = jsonData[0];
                    setLevelName(`Level ${firstLesson.skill_training} Training Details`);
                }

                setLessons(jsonData);
                console.log(jsonData)
            } catch (error) {
                console.error('Fetch error:', error);
                setError('Failed to load lessons');
            } finally {
                setLoading(false);
            }
        };

        fetchLessons();
    }, []);

    const groupLessonsByDay = (lessonsToGroup: Lesson[]): GroupedLessons => {
        const grouped: GroupedLessons = {};
        lessonsToGroup.forEach(lesson => {
            const dayKey = `day-${lesson.day}`;
            if (!grouped[dayKey]) {
                grouped[dayKey] = {
                    day: `Day ${lesson.day}`,
                    day_name: lesson.day_name,
                    lessons: []
                };
            }
            grouped[dayKey].lessons.push(lesson);
        });
        return grouped;
    };

    const handleLessonClick = (lesson: Lesson) => {
        if (lesson.title === 'DOJO') {
            // navigate('/SearchBar');
        } 
        else if(lesson.title === 'Level 1 Evaluation'){
            const questionPaperId = 49;
            navigate('/assign-remote', {state:{questionPaperId,Level:'Level 1'}})
        } else {
            navigate(`/level1/${lesson.id}`);
        }
    };

    if (loading) {
        return (
            <div>
                <Nav/>
                <div className="max-w-6xl  mx-auto mt-10px-4 py-6">
                    <div className="flex justify-center items-center h-64">
                        <p>Loading lessons...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <Nav  />
                <div className="max-w-6xl  mx-auto mt-10 px-4 py-6">
                    <div className="flex justify-center items-center h-64">
                        <p className="text-red-500">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    const groupedLessons = groupLessonsByDay(lessons);

     return (
        <div>
            <Nav  />
            <div className="max-w-6xl mx-auto mt-10 px-4 py-6">
                <p className="text-[28px] font-bold text-center text-[#1c2a4d]">Basic DOJO Training</p>
                <div className="space-y-6">
                    {Object.keys(groupedLessons)
                        .sort((a, b) => {
                            const dayA = groupedLessons[a].day;
                            const dayB = groupedLessons[b].day;
                            return parseInt(dayA.replace(/\D/g, ''), 10) - parseInt(dayB.replace(/\D/g, ''), 10);
                        })
                        .map((dayKey) => {
                            const dayData = groupedLessons[dayKey];
                            return (
                                <div key={dayKey} className="bg-white rounded-lg p-6 flex gap-8">
                                    <div className="w-1/4 text-center">
                                        <p className="text-2xl font-bold text-[#1c2a4d]">{dayData.day_name}</p>
                                    </div>

                                    <div className="flex-1 space-y-4">
                                        {dayData.lessons
                                            .filter((lesson) => lesson.title !== 'sdgsdfg')
                                            .map((lesson) => {
                                                const isSpecialCard = lesson.title === 'DOJO' || 
                                                                    lesson.title === 'Level 1 Evaluation';
                                                const cardColor = lesson.title === 'DOJO' 
                                                    ? 'blue' 
                                                    : lesson.title === 'Level 1 Evaluation' 
                                                    ? 'orange' 
                                                    : 'gray';

                                                return (
                                                    <div
                                                        key={`${dayKey}-${lesson.id}`}
                                                        className={`p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer
                                                            ${isSpecialCard ? 
                                                                `bg-${cardColor}-100 ` : 
                                                                'bg-gray-50'
                                                            }`}
                                                        onClick={() => handleLessonClick(lesson)}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <p className={`font-semibold ${
                                                                    isSpecialCard ? 
                                                                        `text-${cardColor}-800` : 
                                                                        'text-[#1c2a4d]'
                                                                }`}>
                                                                    {lesson.title}
                                                                </p>
                                                                {lesson.description && (
                                                                    <p className={`text-sm mt-1 ${
                                                                        isSpecialCard ? 
                                                                            `text-${cardColor}-600` : 
                                                                            'text-gray-500'
                                                                    }`}>
                                                                        {lesson.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>
        </div>
    );
};

export default Level1;