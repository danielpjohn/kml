import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Nav from "../HomeNav/nav";

const API_BASE_URL = 'http://127.0.0.1:8000';

interface QualityLine {
  id: number;
  name: string;
  quality: number;
}

interface EmployeeData {
  name: string;
  pay_code: string;
}

interface QATraineeData {
  id: number;
  traineeId: string;
  line_id: number;
  trainee_name?: string;
  line_name?: string;
  trainer_name?: string;
  ojtscores?: QAOjtScore[];
}

interface QATrainingTopic {
  id: number;
  sl_no: number;
  topic: string;
  date: string;
}

interface QAOJTDay {
  id: number;
  name: string;
}

interface QAOjtScore {
  topic_id: number;
  day_id: number;
  score: number;
}

interface QASubmissionData {

  traineeId: string;
  trainee_name: string;
  line: number;
  line_name: string;
  trainer_name: string;
  ojtscores: QAOjtScore[];
}

const Level2OjtQualityTable = () => {
  const location = useLocation();
  const { operatorId,  } = location.state || {};
  const [employeeData, setEmployeeData] = useState<EmployeeData>({ name: '', pay_code: '' });
  const [qualityLines, setQualityLines] = useState<QualityLine[]>([]);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [traineeData, setTraineeData] = useState<QATraineeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trainingTopics, setTrainingTopics] = useState<QATrainingTopic[]>([]);
  const [trainingDays, setTrainingDays] = useState<QAOJTDay[]>([]);
  const [trainerName, setTrainerName] = useState<string>('');
  const [scores, setScores] = useState<{[key: string]: number}>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [hasExistingData, setHasExistingData] = useState(false);

  useEffect(() => {
    // Fetch QA training topics
    axios.get<QATrainingTopic[]>(`${API_BASE_URL}/qa-training-topics/`)
      .then(res => {
        setTrainingTopics(res.data);
      })
      .catch(err => console.error('Failed to fetch QA training topics:', err));

    // Fetch QA OJT days
    axios.get<QAOJTDay[]>(`${API_BASE_URL}/qa-ojt-days/`)
      .then(res => {
        setTrainingDays(res.data);
      })
      .catch(err => console.error('Failed to fetch QA OJT days:', err));

    // Fetch quality lines
    axios.get<QualityLine[]>(`${API_BASE_URL}/leveltwo-quality-lines/`)
      .then(res => {
        setQualityLines(res.data);
      })
      .catch(err => console.error('Failed to fetch quality lines:', err));
  }, []);

  useEffect(() => {
    if (operatorId) {
      // Fetch employee data
      axios.get<EmployeeData>(`${API_BASE_URL}/employee-name/${operatorId}`)
        .then(res => {
          setEmployeeData(res.data);
        })
        .catch(err => console.error('Failed to fetch employee data:', err));
    }
  }, [operatorId]);

  const handleLineChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lineId = parseInt(e.target.value);
    setSelectedLine(lineId);
    setSubmitError(null);
    setSubmitSuccess(false);
    setHasExistingData(false);
  };

  const handleScoreChange = (topicId: number, dayId: number, value: string) => {
    const scoreKey = `${topicId}_${dayId}`;
    const numValue = parseInt(value);
    
    if (value === '' || (numValue >= 0 && numValue <= 10)) {
      setScores(prev => ({
        ...prev,
        [scoreKey]: value === '' ? 0 : numValue
      }));
    }
  };

  useEffect(() => {
    if (selectedLine && operatorId) {
      setLoading(true);
      setError(null);
      setHasExistingData(false);
      
      axios.get<QATraineeData>(`${API_BASE_URL}/qa-trainee/${operatorId}/${selectedLine}/`)
        .then(res => {
          console.log('QA Trainee data:', res.data);
          setTraineeData(res.data);
          
          if (res.data && res.data.ojtscores && res.data.ojtscores.length > 0) {
            const newScores: {[key: string]: number} = {};
            res.data.ojtscores.forEach(score => {
              const scoreKey = `${score.topic_id}_${score.day_id}`;
              newScores[scoreKey] = score.score;
            });
            setScores(newScores);
            setHasExistingData(true);
            
            if (res.data.trainer_name) {
              setTrainerName(res.data.trainer_name);
            }
          } else {
            setScores({});
            setTrainerName('');
            setHasExistingData(false);
          }
          
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch QA trainee data:', err);
          setError(err.response?.data?.error || 'Failed to fetch QA trainee data');
          setScores({});
          setTrainerName('');
          setHasExistingData(false);
          setLoading(false);
        });
    }
  }, [selectedLine, operatorId]);



  const handleSubmit = async () => {
    if (!selectedLine || !trainerName.trim()) {
      setSubmitError('Please fill in all required fields: Quality Line, Trainer Name');
      return;
    }

    const selectedLineData = qualityLines.find(l => l.id === selectedLine);
    
    if (!selectedLineData) {
      setSubmitError('Selected quality line not found');
      return;
    }

    // Build QA OJT scores array
    const qaOjtscores: QAOjtScore[] = [];
    trainingTopics.forEach(topic => {
      trainingDays.forEach(day => {
        const scoreKey = `${topic.id}_${day.id}`;
        const score = scores[scoreKey] || 0;
        qaOjtscores.push({
          topic_id: topic.id,
          day_id: day.id,
          score: score
        });
      });
    });

    const submissionData: QASubmissionData = {

      traineeId: operatorId,
      trainee_name: employeeData.name,
      line: selectedLine,
      line_name: selectedLineData.name,
      trainer_name: trainerName,
      ojtscores: qaOjtscores
    };

    console.log('Submitting QA data:', submissionData);

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      let response;
      if (hasExistingData && traineeData?.id) {
        // Update existing record
        response = await axios.put(`${API_BASE_URL}/nested-qa-trainees/${traineeData.id}/`, submissionData);
      } else {
        // Create new record
        response = await axios.post(`${API_BASE_URL}/nested-qa-trainees/`, submissionData);
      }
      
      console.log('QA Submission successful:', response.data);
      setSubmitSuccess(true);
      setTraineeData(response.data);
      setHasExistingData(true);
    } catch (err: any) {
      console.error('QA Submission failed:', err);
      setSubmitError(err.response?.data?.error || 'Failed to submit QA scores');
    } finally {
      setSubmitting(false);
    }
  };

  return (
     <div className="w-full min-h-screen bg-white py-4 md:py-8 px-2 md:px-4 font-sans">
      <Nav />
      <div className="w-full max-w-[1400px]  mt-[54px] mx-auto border border-black bg-white rounded-md overflow-x-auto">
        {/* Table container with horizontal scroll for small screens */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm md:text-[15px] text-black border border-black min-w-[800px]">
            <thead>
              <tr>
                <th colSpan={10} className="text-center font-bold text-lg md:text-xl py-2 border border-black bg-white">
                  Level-2 QA OJT MONITORING SHEET - QUALITY
                </th>
              </tr>
              <tr>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Trainee Name:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-20 md:w-32"
                    value={employeeData.name}
                    readOnly
                  />
                </th>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Trainee Id:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-16 md:w-24"
                    value={operatorId}
                    readOnly
                  />
                </th>
                {trainingDays.map((day) => (
                  <th key={day.id} rowSpan={2} className="w-[7%] md:w-[8%] border border-black align-top bg-white whitespace-nowrap">
                    {day.name}
                  </th>
                ))}
              </tr>
              <tr>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Quality Line:{" "}
                  <select
                    className="border-b border-black focus:outline-none bg-transparent w-28 md:w-36"
                    value={selectedLine || ''}
                    onChange={handleLineChange}
                  >
                    <option value="">Select Line</option>
                    {qualityLines.map((line) => (
                      <option key={line.id} value={line.id}>
                        {line.name}
                      </option>
                    ))}
                  </select>
                  {loading && <span className="ml-1 md:ml-2 text-xs md:text-sm">Loading...</span>}
                </th>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Department:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-24 md:w-auto"
                    value="Quality Assurance"
                    readOnly
                  />
                </th>
              </tr>
              <tr>
                <th className="w-[5%] border border-black bg-white whitespace-nowrap">S.NO.</th>
                <th className="w-[28%] md:w-[30%] border border-black bg-white" colSpan={2}>QUALITY TRAINING TOPIC</th>
                <th className="w-[10%] border border-black bg-white whitespace-nowrap">Date</th>
                {trainingDays.map((day) => (
                  <th key={day.id} className="border border-black bg-white"></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trainingTopics.map((topic) => (
                <tr key={topic.id} className="bg-white">
                  <td className="text-center border border-black">{topic.sl_no}</td>
                  <td className="border border-black p-1 text-xs md:text-sm" colSpan={2}>{topic.topic}</td>
                  <td className="border border-black p-1 whitespace-nowrap text-xs md:text-sm">{topic.date}</td>
                  {trainingDays.map((day) => (
                    <td key={day.id} className="border border-black">
                      <input 
                        type="number" 
                        min="0" 
                        max="10" 
                        className="w-20 md:w-24 border-b border-black focus:outline-none bg-transparent text-center text-xs md:text-sm"
                        value={scores[`${topic.id}_${day.id}`] || ''}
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
                    className="border-b border-black focus:outline-none bg-transparent w-24 md:w-32"
                    value={trainerName}
                    onChange={(e) => setTrainerName(e.target.value)}
                    placeholder="Trainer name"
                  />
                </td>
                {trainingDays.map((day) => (
                  <td key={day.id} className="border border-black"></td>
                ))}
              </tr>
              
                          <tr className="bg-white">
              <td colSpan={4} className="font-bold text-center border border-black p-1">Judgement Criteria</td>
              <td colSpan={6} className="font-bold text-center border border-black p-1">
                {trainingDays.length > 0 ? `${trainingDays[trainingDays.length - 1].name} Assessment should be 100%` : 'Final Assessment should be 100%'}
              </td>
            </tr>
            <tr className="bg-white">
              <td className="text-center border border-black">1</td>
              <td colSpan={3} className="border border-black p-1">10 Marks:- OK</td>
              <td colSpan={6} rowSpan={2} className="text-center font-bold align-middle border border-black bg-white">Passing Criteria:- 100%</td>
            </tr>
            <tr className="bg-white">
              <td className="text-center border border-black">2</td>
              <td colSpan={3} className="border border-black p-1">0 Marks:- Not OK</td>
            </tr>
            <tr className="bg-white">
              <td colSpan={10} className="font-bold pl-2 border border-black">If failed in evaluation re-training is required</td>

            </tr>
          </tbody>
        </table>
         </div>
        {/* Submit Section */}
        <div className="p-3 md:p-4 border-t border-black bg-gray-50">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
            <div className="text-xs md:text-sm text-gray-600">
               {error && <div className="text-red-600 mb-1">{error}</div>}
              Fill in all scores (0-10) and trainer information before submitting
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
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              {submitError && (
                <div className="text-red-600 text-xs md:text-sm">{submitError}</div>
              )}
              {submitSuccess && (
                <div className="text-green-600 text-xs md:text-sm">Successfully submitted!</div>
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
                {submitting ? 'Submitting...' : hasExistingData ? 'Update QA Scores' : 'Submit QA Scores'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Level2OjtQualityTable;