import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Shield, CheckCircle, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ExpandedSections {
  [key: string]: boolean;
}

interface QualityLine {
  id: number;
  name: string;
  quality: number;
}

interface QualityDepartment {
  id: number;
  name: string;
  qualityleveltwolines: QualityLine[]; // Matches your API response exactly
}

const API_BASE_URL = 'http://127.0.0.1:8000';
const backgroundColors = ['from-gray-800 to-gray-900'];

const QualityContent = () => {
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});
  const [qualityData, setQualityData] = useState<QualityDepartment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/leveltwo-quality/`);

        if (!response.ok) {
          throw new Error('Failed to fetch quality data');
        }

        const data: QualityDepartment[] = await response.json();
        setQualityData(data);

        // Expand all departments by default
        const initialExpanded: ExpandedSections = {};
        data.forEach(dept => {
          initialExpanded[dept.id.toString()] = true;
        });
        setExpandedSections(initialExpanded);

      } catch (err) {
        console.error('Error fetching quality data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const LineToQuestionPaperId: Record<string, { id: number, name: string }[]> = {
    'PU': [{ id: 97, name: 'PU Evaluation' }],
    'Bending Line': [{ id: 98, name: 'Bending Evaluation' }],
    'RSB Line': [
      { id: 98, name: 'RSB Evaluvation  ' },

    ],
    'FSB Line': [
      { id: 98, name: 'FSB Evaluvation  ' },
    ],
    'FSC Line': [
      { id: 98, name: 'FSC Evaluvation  ' },
    ],
    'Front Conveyor': [{ id: 96, name: 'Front Conveyor Evaluation' }],
    'FSC': [{ id: 96, name: 'FSC Evaluation' }],
    'FSB': [{ id: 96, name: 'FSB Evaluation' }],
    'Rear Line': [{ id: 96, name: 'Rear Line Evaluation' }],
  };


  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleQualityTestClick = (lineId: number, lineName: string, testId?: number) => {
    const tests = LineToQuestionPaperId[lineName] || [];
    const questionPaperId = testId || (tests.length > 0 ? tests[0].id : null);

    navigate('/assign-remote', {
      state: {
        lineId,
        lineName,
        questionPaperId,
        Level: 'Level 2',
      },
    });
  };


  const handleOJTClick = (lineId: number, lineName: string) => {
    navigate('/SearchBar', {
      state: { lineId, lineName, prevpage: 'QualityLevel2' }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3">Loading quality data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-medium">Error loading data</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {qualityData.map(department => (
        <div key={department.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Department Header */}
          <div
            className={`bg-gradient-to-br from-gray-800 to-gray-900 text-white p-4 flex items-center justify-between cursor-pointer ${expandedSections[department.id.toString()] ? 'rounded-t-lg' : 'rounded-lg'
              }`}
            onClick={() => toggleSection(department.id.toString())}
          >
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5" />
              <span className="font-medium">{department.name}</span>
            </div>
            {expandedSections[department.id.toString()] ? (
              <ChevronDown className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </div>

          {/* Quality Lines */}
          {expandedSections[department.id.toString()] && (
            <div className="p-6 bg-gray-50">
              {department.qualityleveltwolines.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  No quality lines found for this department
                </div>
              ) : (
                <div className="space-y-4">
                  {department.qualityleveltwolines.map(line => (
                    <div key={line.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-3 font-medium">
                        {line.name}
                      </div>
                      <div className="p-4 bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div
                            className="flex items-center space-x-3 p-4 bg-gray-100 rounded-lg hover:bg-blue-100 cursor-pointer"
                            onClick={() => handleQualityTestClick(line.id, line.name)}
                          >
                            <CheckCircle className="w-5 h-5 text-gray-600" />
                            <span className="font-medium">Quality Test</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 p-4 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                            onClick={() => handleOJTClick(line.id, line.name)}
                          >
                            <GraduationCap className="w-5 h-5" />
                            <span className="font-medium">On-Job Training</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default QualityContent;