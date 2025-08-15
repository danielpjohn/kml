import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Settings, CheckCircle, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ExpandedSections {
  [key: string]: boolean;
}

interface QualityLevelThreeLine {
  id: number;
  name: string;
  quality: number;
}

interface Quality {
  id: number;
  name: string;
  qualitylevelthreelines: QualityLevelThreeLine[];
}

const API_BASE_URL = 'http://127.0.0.1:8000';

const QualityAssurance = () => {
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});
  const [qualityData, setQualityData] = useState<Quality[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/level-three-quality/`);

        if (!response.ok) {
          throw new Error('Failed to fetch quality data from server');
        }

        const data = await response.json();
        setQualityData(data);

        const initialExpanded: ExpandedSections = {};
        data.forEach((quality: Quality) => {
          initialExpanded[quality.id.toString()] = true;
        });
        setExpandedSections(initialExpanded);

        setError(null);
      } catch (err) {
        console.error('Failed to fetch quality data:', err);
        setError('Failed to load quality data from server');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleSection = (sectionId: string): void => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };
  const LineToQuestionPaperId: Record<string, { id: number, name: string }[]> = {
    'PU': [{ id: 100, name: 'PU Evaluation' }],
    'Bending Line': [{ id: 101, name: 'Bending Evaluation' }],
    'RSB Line': [
      { id: 101, name: 'RSB Evaluvation  ' },

    ],
    'FSB Line': [
      { id: 101, name: 'FSB Evaluvation  ' },
    ],
    'FSC Line': [
      { id: 101, name: 'FSC Evaluvation  ' },
    ],
    'Front Conveyor': [{ id: 99, name: 'Front Conveyor Evaluation' }],
    'FSC': [{ id: 99, name: 'FSC Evaluation' }],
    'FSB': [{ id: 99, name: 'FSB Evaluation' }],
    'Rear Line': [{ id: 99, name: 'Rear Line Evaluation' }],
  };

  const handleEvaluationTestClick = (lineId: number, lineName: string, testId?: number) => {
    const tests = LineToQuestionPaperId[lineName] || [];
    const questionPaperId = testId || (tests.length > 0 ? tests[0].id : null);

    navigate('/assign-remote', {
      state: {
        lineId,
        lineName,
        questionPaperId,
        Level: 'Level 3',
      },
    });
  };


  const handleOJTClick = (lineId: number, lineName: string) => {
    navigate('/SearchBar', {
      state: {
        lineId,
        lineName,
        prevpage: 'QualityLevel3',
      },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading quality data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-medium">Error loading data</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {qualityData.map((quality) => (
        <div key={quality.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div
            className={`bg-gradient-to-br from-gray-800 to-gray-900 text-white p-4 flex items-center justify-between cursor-pointer hover:from-gray-700 hover:to-gray-800 transition-all duration-200 ${expandedSections[quality.id.toString()] ? 'rounded-t-lg' : 'rounded-lg'
              }`}
            onClick={() => toggleSection(quality.id.toString())}
          >
            <div className="flex items-center space-x-3">
              <Settings className="w-5 h-5" />
              <span className="font-medium">{quality.name}</span>
            </div>
            {expandedSections[quality.id.toString()] ? (
              <ChevronDown className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </div>

          {expandedSections[quality.id.toString()] && quality.qualitylevelthreelines && quality.qualitylevelthreelines.length > 0 && (
            <div className="p-6 bg-gray-50">
              <div className="space-y-4">
                {quality.qualitylevelthreelines.map((line) => (
                  <div key={line.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className={`bg-gradient-to-r from-gray-800 to-gray-900 text-white p-3 font-medium flex items-center justify-between`}>
                      <span className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>{line.name} (Quality: {line.quality})</span>
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                    <div className="p-4 bg-gray-50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                          className="flex items-center space-x-3 p-4 bg-gray-100 rounded-lg hover:bg-blue-100 hover:border-blue-300 border-2 border-transparent transition-all duration-200 cursor-pointer"
                          onClick={() => handleEvaluationTestClick(line.id, line.name)}
                        >
                          <CheckCircle className="w-5 h-5 text-gray-600" />
                          <span className="text-gray-700 font-medium">Quality Test</span>
                        </div>
                        <div
                          onClick={() => handleOJTClick(line.id, line.name)}
                          className="flex items-center space-x-3 p-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors duration-200">
                          <GraduationCap className="w-5 h-5" />
                          <span className="font-medium">On-Job Training</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default QualityAssurance;