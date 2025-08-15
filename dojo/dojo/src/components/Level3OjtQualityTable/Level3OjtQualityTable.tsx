import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import Nav from "../HomeNav/nav";

const API_BASE_URL = 'http://127.0.0.1:8000';

interface Trainee {
    id: number;
    trainee: string;
    trainee_name: string;
    line: number;
    line_name: string;
    name: string;
    ojtscores?: OjtScore[];
}

interface TrainingTopic {
    id: number;
    sl_no: number;
    topic: string;
    date: string;
}

interface TrainingDay {
    id: number;
    name: string;
}

interface OjtScore {
    id?: number;
    topic_id: number;
    day_id: number;
    score: number;
}

interface Line {
    id: number;
    name: string;
}

interface EmployeeData {
    name: string;
    pay_code: string;
}

interface SubmissionData {
    id?: number;
    traineeId: string;
    trainee_name: string;
    line: number;
 
    trainer_name: string;
    ojtscores: OjtScore[];
}

const Level3OjtQualityTable = () => {
    const location = useLocation();
    const { operatorId } = location.state || {};
    const [lines, setLines] = useState<Line[]>([]);
    const [employeeData, setEmployeeData] = useState<EmployeeData>({ name: '', pay_code: '' });
    const [selectedLine, setSelectedLine] = useState<number | null>(null);
    const [traineeData, setTraineeData] = useState<Trainee | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [topics, setTopics] = useState<TrainingTopic[]>([]);
    const [days, setDays] = useState<TrainingDay[]>([]);
    const [trainerName, setTrainerName] = useState('');
    // Updated scores state to match Level3OjtTable pattern
    const [scores, setScores] = useState<{ [key: string]: number }>({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [hasExistingData, setHasExistingData] = useState(false);

    useEffect(() => {
        // Fetch quality lines
        axios.get<Line[]>(`${API_BASE_URL}/level-three-quality-line/`)
            .then(res => setLines(res.data))
            .catch(err => console.error('Failed to fetch quality lines:', err));

        // Fetch QA training topics
        axios.get<TrainingTopic[]>(`${API_BASE_URL}/level-three-qa-topics/`)
            .then(res => setTopics(res.data))
            .catch(err => console.error('Failed to fetch QA topics:', err));

        // Fetch QA training days
        axios.get<TrainingDay[]>(`${API_BASE_URL}/level-three-qa-days/`)
            .then(res => {
                setDays(res.data);
                console.log(res.data);
            })
            .catch(err => console.error('Failed to fetch QA days:', err));
    }, []);

    console.log(topics)

    useEffect(() => {
        if (operatorId) {
            // Fetch employee data
            axios.get<EmployeeData>(`${API_BASE_URL}/employee-name/${operatorId}`)
                .then(res => {
                    setEmployeeData(res.data);
                    console.log(res.data);
                })
                .catch(err => console.error('Failed to fetch employee data:', err));
        }
    }, [operatorId]);

    const handleLineChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const lineId = parseInt(e.target.value);
        setSelectedLine(lineId);
        // Clear any previous error/success messages
        setSubmitError(null);
        setSubmitSuccess(false);
        setHasExistingData(false);
    };

    // Updated handleScoreChange method with better validation
    const handleScoreChange = (topicId: number, dayId: number, value: string) => {
        const scoreKey = `${topicId}_${dayId}`;
        
        // Handle empty string
        if (value === '') {
            setScores(prev => ({
                ...prev,
                [scoreKey]: 0
            }));
            return;
        }

        const numValue = parseInt(value, 10);

        // Only update if it's a valid number between 0-10
        if (!isNaN(numValue) && numValue >= 0 && numValue <= 10) {
            setScores(prev => ({
                ...prev,
                [scoreKey]: numValue
            }));
        }
        
        console.log(`Score changed for topic ${topicId}, day ${dayId}: ${value} -> ${numValue}`);
    };

    useEffect(() => {
        if (selectedLine && operatorId) {
            setLoading(true);
            setError(null);
            setHasExistingData(false);

            axios.get<Trainee>(`${API_BASE_URL}/qa-trainee/${operatorId}/${selectedLine}/`)
                .then(res => {
                    console.log('QA Trainee data:', res.data);
                    setTraineeData(res.data);

                    // Populate scores if trainee data exists - matching Level3OjtTable pattern
                    if (res.data && res.data.ojtscores && res.data.ojtscores.length > 0) {
                        const newScores: { [key: string]: number } = {};
                        res.data.ojtscores.forEach(score => {
                            const scoreKey = `${score.topic_id}_${score.day_id}`;
                            newScores[scoreKey] = score.score;
                        });
                        setScores(newScores);
                        setHasExistingData(true);

                        // Set trainer name if available
                        if (res.data.name) {
                            setTrainerName(res.data.name);
                        }
                    } else {
                        // Clear scores if no data exists
                        setScores({});
                        setTrainerName('');
                        setHasExistingData(false);
                    }

                    setLoading(false);
                })
                .catch(err => {
                    console.error('Failed to fetch QA trainee data:', err);
                    if (err.response?.status === 404) {
                        setTraineeData(null);
                        setError('No existing QA training data found for this trainee');
                    } else {
                        setError(err.response?.data?.error || 'Failed to fetch QA trainee data');
                    }
                    // Clear scores on error
                    setScores({});
                    setTrainerName('');
                    setHasExistingData(false);
                    setLoading(false);
                });
        }
    }, [selectedLine, operatorId]);

    const handleSubmit = async () => {
        if (!selectedLine || !trainerName.trim()) {
            console.log('selectedLine', selectedLine);
            console.log('trainerName', trainerName);
            setSubmitError('Please fill in all required fields: Line, Trainer Name');
            return;
        }

        const selectedLineData = lines.find(l => l.id === selectedLine);
        if (!selectedLineData) {
            setSubmitError('Selected line not found');
            return;
        }

        // Build OJT scores array - ensuring proper data types and validation
        const ojtscores: OjtScore[] = [];
        topics.forEach(topic => {
            days.forEach(day => {
                const scoreKey = `${topic.id}_${day.id}`;
                const scoreValue = scores[scoreKey];
                
                // Ensure score is a valid number between 0-10
                let score = 0;
                if (typeof scoreValue === 'number' && !isNaN(scoreValue)) {
                    score = Math.max(0, Math.min(10, scoreValue));
                } else if (typeof scoreValue === 'string') {
                    const parsedScore = parseInt(scoreValue);
                    if (!isNaN(parsedScore)) {
                        score = Math.max(0, Math.min(10, parsedScore));
                    }
                }
                
                ojtscores.push({
                    topic_id: Number(topic.id),
                    day_id: Number(day.id),
                    score: Number(score)
                });
            });
        });

        // Log the scores for debugging
       

        const submissionData: SubmissionData = {
            traineeId: operatorId,
            trainee_name: employeeData.name || '',
            line: Number(selectedLine),
     
            trainer_name: trainerName.trim(),
            ojtscores: ojtscores
        };

        // Only include id if updating existing data
        if (hasExistingData && traineeData?.id) {
            submissionData.id = traineeData.id;
        }

        console.log('Final submission data:', JSON.stringify(submissionData, null, 2));

        setSubmitting(true);
        setSubmitError(null);
        setSubmitSuccess(false);
 console.log('Raw scores object:', submissionData);
        try {
            let response;
            console.log('hasExistingData:', hasExistingData);
            console.log('traineeData?.id:', traineeData?.id);
            
            if (hasExistingData && traineeData?.id) {
                // Use PUT request for updating existing data with the specific ID
                console.log('Updating existing QA data with PUT request');
                response = await axios.put(`${API_BASE_URL}/nested-level-three-qa-trainees/${traineeData.id}/`, submissionData);
            } else {
                // Use POST request for creating new data
                console.log('Creating new QA data with POST request');
                response = await axios.post(`${API_BASE_URL}/nested-level-three-qa-trainees/`, submissionData);
            }
            
            console.log('QA Submission successful:', response.data);
            setSubmitSuccess(true);

            // Update the traineeData with the response data
            setTraineeData(response.data);
            setHasExistingData(true);
        } catch (err: any) {
            console.error('QA Submission failed:', err);
            console.error('Error response:', err.response?.data);
            setSubmitError(err.response?.data?.error || err.response?.data?.message || 'Failed to submit QA scores');
        } finally {
            setSubmitting(false);
        }
    };

    console.log(hasExistingData);

   return (
        <div className="w-full min-h-screen bg-white py-4 md:py-6 px-2 md:px-4 font-sans">
                 <Nav />
                 <div className="w-full max-w-[1400px]  mt-[54px] mx-auto border border-black bg-white rounded-md overflow-x-auto">
                {/* Table container with horizontal scroll for small screens */}
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm md:text-[15px] text-black border border-black min-w-[800px]">
                        <thead>
                            <tr>
                                <th colSpan={10} className="text-center font-bold text-lg md:text-xl py-2 border border-black bg-white">
                                    LEVEL-3  OJT MONITORING SHEET- QUALITY
                                </th>
                            </tr>
                            <tr>
                                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                                    Trainee Name:{" "}
                                    <input
                                        type="text"
                                        className="border-b border-black focus:outline-none bg-transparent w-20 md:w-28"
                                        value={employeeData.name}
                                        readOnly
                                    />
                                </th>
                                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                                    Trainee ID:{" "}
                                    <input
                                        type="text"
                                        className="border-b border-black focus:outline-none bg-transparent w-16 md:w-20"
                                        value={operatorId || ''}
                                        readOnly
                                    />
                                </th>
                                {days.map((day) => (
                                    <th key={day.id} rowSpan={2} className="w-[7%] md:w-[8%] border border-black align-top bg-white whitespace-nowrap">
                                        {day.name}
                                    </th>
                                ))}
                            </tr>
                            <tr>
                                <th colSpan={4} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                                    Line Name:{" "}
                                    <select
                                        className="border-b border-black focus:outline-none bg-transparent w-28 md:w-36"
                                        value={selectedLine || ''}
                                        onChange={handleLineChange}
                                    >
                                        <option value="">Select Line</option>
                                        {lines.map((line) => (
                                            <option key={line.id} value={line.id}>
                                                {line.name}
                                            </option>
                                        ))}
                                    </select>
                                    {loading && <span className="ml-1 md:ml-2 text-xs md:text-sm">Loading...</span>}
                                </th>
                            </tr>
                            <tr>
                                <th className="w-[5%] border border-black bg-white whitespace-nowrap">S.NO.</th>
                                <th className="w-[28%] md:w-[30%] border border-black bg-white" colSpan={2}>TRAINING TOPIC</th>
                                <th className="w-[10%] border border-black bg-white whitespace-nowrap">Date</th>
                                {days.map((day) => (
                                    <th key={day.id} className="border border-black bg-white"></th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {topics.map((topic) => (
                                <tr key={topic.id} className="bg-white">
                                    <td className="text-center border border-black">{topic.sl_no}</td>
                                    <td className="border border-black p-1 text-xs md:text-sm" colSpan={2}>{topic.topic}</td>
                                    <td className="border border-black p-1 whitespace-nowrap text-xs md:text-sm">{topic.date}</td>
                                    {days.map((day) => (
                                        <td key={day.id} className="border border-black">
                                            <input
                                                type="number"
                                                min="0"
                                                max="10"
                                                className="w-20 md:w-24 border-b border-black focus:outline-none bg-transparent text-center text-xs md:text-sm"
                                                value={scores[`${topic.id}_${day.id}`] ?? ''}
                                                onChange={(e) => handleScoreChange(topic.id, day.id, e.target.value)}
                                                placeholder="0-10"
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))}

                            <tr className="bg-white">
                                <td colSpan={4} className="font-bold text-right border border-black p-1 whitespace-nowrap text-xs md:text-sm">
                                    Trainer Name{" "}
                                    <input
                                        type="text"
                                        className="border-b border-black focus:outline-none bg-transparent w-24 md:w-28"
                                        value={trainerName}
                                        onChange={(e) => setTrainerName(e.target.value)}
                                        placeholder="Trainer name"
                                    />
                                </td>
                                {days.map((day) => (
                                    <td key={day.id} className="border border-black"></td>
                                ))}
                            </tr>
                            
                            <tr className="bg-white">
                                <td colSpan={4} className="font-bold text-center border border-black p-1 text-xs md:text-sm">Judgement Criteria</td>
                                <td colSpan={6} className="font-bold text-center border border-black p-1 text-xs md:text-sm">
                                    {days.length > 0 ? `${days[days.length - 1].name} Assessment should be 100%` : 'Final Assessment should be 100%'}
                                </td>
                            </tr>
                            <tr className="bg-white">
                                <td className="text-center border border-black text-xs md:text-sm">1</td>
                                <td colSpan={3} className="border border-black p-1 text-xs md:text-sm">10 Marks:- OK</td>
                                <td colSpan={6} rowSpan={2} className="text-center font-bold align-middle border border-black bg-white text-xs md:text-sm">Passing Criteria:- 100%</td>
                            </tr>
                            <tr className="bg-white">
                                <td className="text-center border border-black text-xs md:text-sm">2</td>
                                <td colSpan={3} className="border border-black p-1 text-xs md:text-sm">0 Marks:- Not OK</td>
                            </tr>
                            <tr className="bg-white">
                                <td colSpan={10} className="font-bold pl-2 border border-black text-xs md:text-sm">If failed in evaluation re-training is required</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Submit Section - made responsive */}
                <div className="p-3 md:p-4 border-t border-black bg-gray-50">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                        <div className="text-xs md:text-sm text-gray-600">
                            {error && <div className="text-red-600 mb-1">{error}</div>}
                            Fill in all scores (0-10) and trainer information
                            {hasExistingData && (
                                <div className="text-blue-600 mt-1 text-xs md:text-sm">
                                    ✓ Existing QA training data loaded
                                </div>
                            )}
                            {!hasExistingData && selectedLine && (
                                <div className="text-green-600 mt-1 text-xs md:text-sm">
                                    ✓ New QA training record
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                            {submitError && (
                                <div className="text-red-600 text-xs md:text-sm">{submitError}</div>
                            )}
                            {submitSuccess && (
                                <div className="text-green-600 text-xs md:text-sm">Submitted!</div>
                            )}
                            <button
                                onClick={handleSubmit}
                                disabled={submitting || !selectedLine || !trainerName.trim()}
                                className={`px-4 py-1 md:px-5 md:py-2 rounded font-medium text-xs md:text-sm ${
                                    submitting || !selectedLine || !trainerName.trim()
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                            >
                                {submitting ? 'Submitting...' : hasExistingData ? 'Update QA' : 'Submit QA'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
  
export default Level3OjtQualityTable;