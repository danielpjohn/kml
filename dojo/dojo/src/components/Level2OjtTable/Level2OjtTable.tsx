import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Nav from "../HomeNav/nav";

const API_BASE_URL = 'http://127.0.0.1:8000';

interface SubStation {
  id: number;
  name: string;
  line: number;
}

interface EmployeeData {
  name: string;
  pay_code: string;
}

interface TraineeData {
  id: number;
  traineeId: string;
  station_id: number;
  trainee_name?: string;
  station?: number;
  station_name?: string;
  trainer_name?: string;
  line?: number;
  line_name?: string;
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
  topic_id: number;
  day_id: number;
  score: number;
}

interface SubmissionData {
  id:number;
  traineeId: string;
  trainee_name: string;
  station: number;
  station_name: string;
  trainer_name: string;
  line: number;
  line_name: string;
  ojtscores: OjtScore[];
}

const Level2OjtTable = () => {
  const location = useLocation();
  const { operatorId, lineId, lineName } = location.state || {};
  const [employeeData, setEmployeeData] = useState<EmployeeData>({ name: '', pay_code: '' });
  const [subStations, setSubStations] = useState<SubStation[]>([]);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);
  const [traineeData, setTraineeData] = useState<TraineeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trainingTopics, setTrainingTopics] = useState<TrainingTopic[]>([]);
  const [trainingDays, setTrainingDays] = useState<TrainingDay[]>([]);
  const [trainerName, setTrainerName] = useState<string>('');
  const [scores, setScores] = useState<{[key: string]: number}>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [hasExistingData, setHasExistingData] = useState(false);

  useEffect(() => {
    // Fetch training topics
    axios.get<TrainingTopic[]>(`${API_BASE_URL}/leveltwo-topics/`)
      .then(res => {
        setTrainingTopics(res.data);
      })
      .catch(err => console.error('Failed to fetch training topics:', err));

    // Fetch training days
    axios.get<TrainingDay[]>(`${API_BASE_URL}/leveltwo-days/`)
      .then(res => {
        setTrainingDays(res.data);
      })
      .catch(err => console.error('Failed to fetch training days:', err));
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

    if (lineId) {
      // Fetch substations for the line
      axios.get<SubStation[]>(`${API_BASE_URL}/substations/?line_id=${lineId}`)
        .then(res => {
          setSubStations(res.data);
        })
        .catch(err => console.error('Failed to fetch substations:', err));
    }
  }, [operatorId, lineId]);



  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const stationId = parseInt(e.target.value);
    setSelectedStation(stationId);
    // Clear any previous error/success messages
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
  if (selectedStation && operatorId) {
    setLoading(true);
    setError(null);
    setHasExistingData(false);
    axios.get<TraineeData>(`${API_BASE_URL}/trainee/${operatorId}/${selectedStation}/`)
      .then(res => {
        console.log('Trainee data:', res.data);
        setTraineeData(res.data);
        
        // Populate scores if trainee data exists
        if (res.data && res.data.ojtscores && res.data.ojtscores.length > 0) {
          const newScores: {[key: string]: number} = {};
          res.data.ojtscores.forEach(score => {
            const scoreKey = `${score.topic_id}_${score.day_id}`;
            newScores[scoreKey] = score.score;
          });
          setScores(newScores);
          setHasExistingData(true);
          
          // Set trainer name if available
          if (res.data.trainer_name) {
            setTrainerName(res.data.trainer_name);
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
        console.error('Failed to fetch trainee data:', err);
        setError(err.response?.data?.error || 'Failed to fetch trainee data');
        // Clear scores on error
        setScores({});
        setTrainerName('');
        setHasExistingData(false);
        setLoading(false);
      });
  }
}, [selectedStation, operatorId]);

// Update the handleSubmit function
const handleSubmit = async () => {
  if (!selectedStation || !trainerName.trim()) {
    console.log('selectedStation', selectedStation);
    console.log('trainerName', trainerName);
    setSubmitError('Please fill in all required fields: Station, Trainer Name');
    return;
  }

  const selectedStationData = subStations.find(s => s.id === selectedStation);
  if (!selectedStationData) {
    setSubmitError('Selected station not found');
    return;
  }

  // Build OJT scores array
  const ojtscores: OjtScore[] = [];
  trainingTopics.forEach(topic => {
    trainingDays.forEach(day => {
      const scoreKey = `${topic.id}_${day.id}`;
      const score = scores[scoreKey] || 0;
      ojtscores.push({
        topic_id: topic.id,
        day_id: day.id,
        score: score
      });
    });
  });

  const submissionData: SubmissionData = {
    id: traineeData?.id || 0, // Include the ID if it exists
    traineeId: operatorId,
    trainee_name: employeeData.name,
    station: selectedStation,
    station_name: selectedStationData.name,
    trainer_name: trainerName,
    line: lineId,
    line_name: lineName,
    ojtscores: ojtscores
  };

  console.log('Submitting data:', submissionData);

  setSubmitting(true);
  setSubmitError(null);
  setSubmitSuccess(false);

  try {
    let response;
    if (hasExistingData && traineeData?.id) {
      // Use PUT request for updating existing data with the specific ID
      console.log('Updating existing data with PUT request');
      response = await axios.put(`${API_BASE_URL}/level2-trainees-score/${traineeData.id}/`, submissionData);
    } else {
      // Use POST request for creating new data
      console.log('Creating new data with POST request');
      response = await axios.post(`${API_BASE_URL}/level2-trainees-score/`, submissionData);
    }
    console.log('Submission successful:', response.data);
    setSubmitSuccess(true);
    
    // Update the traineeData with the response data
    setTraineeData(response.data);
    setHasExistingData(true);
  } catch (err: any) {
    console.error('Submission failed:', err);
    setSubmitError(err.response?.data?.error || 'Failed to submit scores');
  } finally {
    setSubmitting(false);
  }
};

console.log(traineeData)

 return (
    <div className="w-full min-h-screen bg-white py-4 md:py-10 px-2 md:px-4 font-sans">
          <Nav />
          <div className="w-full max-w-[1400px]  mt-[54px] mx-auto border border-black bg-white rounded-md overflow-x-auto">
        {/* Table container with horizontal scroll for small screens */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm md:text-base text-black border border-black min-w-[800px]">
            <thead>
              <tr>
                <th colSpan={10} className="text-center font-bold text-lg md:text-xl py-2 border border-black bg-white">
                                Level-2 OJT MONITORING SHEET - PRODUCTION
                </th>
              </tr>
              <tr>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Trainee Name:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-20 md:w-auto"
                    value={employeeData.name}
                    readOnly
                  />
                </th>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Trainee Id:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-16 md:w-auto"
                    value={operatorId}
                    readOnly
                  />
                </th>
                {trainingDays.map((day) => (
                  <th key={day.id} rowSpan={2} className="w-[6%] md:w-[8%] border border-black align-top bg-white whitespace-nowrap">
                    {day.name}
                  </th>
                ))}
              </tr>
              <tr>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Station Name:{" "}
                  <select
                    className="border-b border-black focus:outline-none bg-transparent w-24 md:w-auto"
                    value={selectedStation || ''}
                    onChange={handleStationChange}
                  >
                    <option value="">Select Station</option>
                    {subStations.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.name}
                      </option>
                    ))}
                  </select>
                  {loading && <span className="ml-1 md:ml-2 text-xs md:text-sm">Loading...</span>}
                </th>
                <th colSpan={2} className="text-left border border-black p-1 bg-white whitespace-nowrap">
                  Line Name:{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-16 md:w-auto"
                    value={lineName || ''}
                    readOnly
                  />
                </th>
              </tr>
              <tr>
                <th className="w-[4%] md:w-[5%] border border-black bg-white whitespace-nowrap">S.NO.</th>
                <th className="w-[25%] md:w-[30%] border border-black bg-white" colSpan={2}>TRAINING TOPIC</th>
                <th className="w-[8%] md:w-[10%] border border-black bg-white whitespace-nowrap">Date</th>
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
                  <td className="border border-black p-1 whitespace-nowrap">{topic.date}</td>
                  {trainingDays.map((day) => (
                    <td key={day.id} className="border border-black">
                      <input 
                        type="number" 
                        min="0" 
                        max="10" 
                        className="w-16 md:w-24 border-b border-black focus:outline-none bg-transparent text-center"
                        value={scores[`${topic.id}_${day.id}`] || ''}
                        onChange={(e) => handleScoreChange(topic.id, day.id, e.target.value)}
                        placeholder="0-10"
                      />
                    </td>
                  ))}
                </tr>
              ))}

            <tr className="bg-white">
                <td colSpan={4} className="font-bold text-right border border-black p-1 whitespace-nowrap">
                  Trainer Name{" "}
                  <input 
                    type="text" 
                    className="border-b border-black focus:outline-none bg-transparent w-24 md:w-auto"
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
        
        {/* Submit Section - made responsive */}
        <div className="p-2 md:p-4 border-t border-black bg-gray-50">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
            <div className="text-xs md:text-sm text-gray-600">
               {error && <div className="text-red-600 mb-1">{error}</div>}
              Fill in all scores (0-10) and trainer information before submitting
              {hasExistingData && (
                <div className="text-blue-600 mt-1 text-xs md:text-sm">
                  ✓ Existing training data loaded - will update existing record
                </div>
              )}
              {!hasExistingData && selectedStation && (
                <div className="text-green-600 mt-1 text-xs md:text-sm">
                  ✓ New training record - will create new entry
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
                disabled={submitting || !selectedStation || !trainerName.trim()}
                className={`px-4 py-1 md:px-6 md:py-2 rounded font-medium text-sm md:text-base ${
                  submitting || !selectedStation || !trainerName.trim()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {submitting ? 'Submitting...' : hasExistingData ? 'Update OJT Scores' : 'Submit OJT Scores'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Level2OjtTable;