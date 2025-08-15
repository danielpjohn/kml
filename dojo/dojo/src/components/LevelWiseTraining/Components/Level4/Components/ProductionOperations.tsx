import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Settings, CheckCircle, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ExpandedSections {
  [key: string]: boolean;
}

interface SubStation {
  id: number;
  name: string;
  line: number;
}

interface LevelTwoLine {
  id: number;
  name: string;
  production: number;
  substations: SubStation[];
}

interface Production {
  id: number;
  name: string;
  leveltwolines: LevelTwoLine[];
}

const API_BASE_URL = 'http://127.0.0.1:8000';
const backgroundColors = ['from-gray-800 to-gray-900'];

const ProductionContent = () => {
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});
  const [productionData, setProductionData] = useState<Production[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productionsResponse, levelTwoLinesResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/productions/`),
          fetch(`${API_BASE_URL}/leveltwo-lines/`)
        ]);

        if (!productionsResponse.ok || !levelTwoLinesResponse.ok) {
          throw new Error('Failed to fetch data from server');
        }

        const productionsData = await productionsResponse.json();
        setProductionData(productionsData);
        
        const initialExpanded: ExpandedSections = {};
        productionsData.forEach((production: Production) => {
          initialExpanded[production.id.toString()] = true;
        });
        setExpandedSections(initialExpanded);
        
        setError(null);
      } catch (err) {
        console.error('Failed to fetch data:', err);
        setError('Failed to load data from server');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getRandomColorIndex = () => {
    return Math.floor(Math.random() * backgroundColors.length);
  };

  const toggleSection = (sectionId: string): void => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };


  const LineToQuestionPaperId: Record<string, {id: number, name: string}[]> = {
    'PU': [{id: 80, name: 'PU Evaluation'}],
    'Bending Line': [{id: 81, name: 'Bending Evaluation'}],
    'RSB Line': [
      {id: 82, name: 'RSB MIG  '},
      {id: 83, name: 'RSB SPM  '},
      {id: 84, name: 'RSB SPOT  '}
    ],
    'FSB Line': [
      {id: 85, name: 'FSB MIG  '},
      {id: 86, name: 'FSB SPM  '},
      {id: 87, name: 'FSB SPOT '}
    ],
    'FSC Line': [
      {id: 88, name: 'FSC MID  '},
      {id: 89, name: 'FSC SPM  '},
      {id: 90, name: 'FSC SPOT  '}
    ],
    'Front Conveyor': [{id: 91, name: 'Front Conveyor Evaluation'}],
    'FSC': [{id: 92, name: 'FSC Evaluation'}],
    'FSB': [{id: 93, name: 'FSB Evaluation'}],
    'Rear Line': [{id: 94, name: 'Rear Line Evaluation'}],
  };

  const handleEvaluationTestClick = (lineId: number, lineName: string, testId?: number) => {
    const tests = LineToQuestionPaperId[lineName] || [];
    const questionPaperId = testId || (tests.length > 0 ? tests[0].id : null);
    
    navigate('/assign-remote', {
      state: {
        lineId,
        lineName,
        questionPaperId,
        prevpage: 'lvl2',
      },
    });
  };

  const handleOJTClick = (lineId: number, lineName: string) => {
    // navigate('/SearchBar', {
    //   state: {
    //     lineId,
    //     lineName,
    //     prevpage: 'lvl2',
    //   },
    // });
    console.log(lineId,lineName)
  };

  const renderEvaluationTests = (lineId: number, lineName: string) => {
    const tests = LineToQuestionPaperId[lineName] || [];
    
    if (tests.length === 1) {
      return (
        <div 
          className="flex  items-center space-x-3 p-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors duration-200"
          onClick={() => handleEvaluationTestClick(lineId, lineName)}
        >
          <CheckCircle className="w-5 h-5 text-gray-600" />
          <span className="text-gray-700 font-medium">{tests[0].name}</span>
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-2">
        {tests.map((test) => (
          <div 
            key={test.id}
            className="flex items-center space-x-3 p-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors duration-200"
            onClick={() => handleEvaluationTestClick(lineId, lineName, test.id)}
          >
            <CheckCircle className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 text-medium">{test.name}</span>
          </div>
        ))}
      </div>
    );
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading production data...</span>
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
      {productionData.map((production) => (
        <div key={production.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div 
            className={`bg-gradient-to-br from-gray-800 to-gray-900 text-white p-4 flex items-center justify-between cursor-pointer hover:from-gray-700 hover:to-gray-800 transition-all duration-200 ${
              expandedSections[production.id.toString()] ? 'rounded-t-lg' : 'rounded-lg'
            }`}
            onClick={() => toggleSection(production.id.toString())}
          >
            <div className="flex items-center space-x-3">
              <Settings className="w-5 h-5" />
              <span className="font-medium">{production.name} Line-1 (Y17)</span>
            </div>
            {expandedSections[production.id.toString()] ? (
              <ChevronDown className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </div>
          
          {expandedSections[production.id.toString()] && production.leveltwolines && production.leveltwolines.length > 0 && (
            <div className="p-6 bg-gray-50">
              <div className="space-y-4">
                {production.leveltwolines.map((line) => {
                  const colorIndex = getRandomColorIndex();
                  return (
                    <div key={line.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <div className={`bg-gradient-to-r ${backgroundColors[colorIndex]} text-white p-3 font-medium flex items-center justify-between`}>
                        <span className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4" />
                          <span>{line.name}</span>
                        </span>
                        <ChevronDown className="w-4 h-4" />
                      </div>
                      <div className="p-4 bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            {renderEvaluationTests(line.id, line.name)}
                          </div>
                          <div 
                            onClick={() => handleOJTClick(line.id, line.name)}
                            className="flex items-center space-x-3 p-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors duration-200"
                          >
                            <GraduationCap className="w-5 h-5" />
                            <span className="font-medium">On-Job Training</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ProductionContent;