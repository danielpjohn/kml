import axios from "axios";
import { useEffect, useState } from "react";
import Nav from "../HomeNav/nav";
import { useDebounce } from 'use-debounce';

interface Station {
  id: number;
  skill: number;
  minimum_skill_required: string;
  min_operator_required: number;
}

interface Operator {
  id: number;
  name: string;
  card_no: string;
  joining_date: string;
}

interface OperatorSkill {
  id: number;
  operator: number;
  station: number;
  skill_level: string;
  sequence: number | null;
}

interface Department {
  id: number;
  name: string;
}

interface MainLine {
  id: number;
  name: string;
}

const getColor = (level: number) => {
  switch (level) {
    case 1: return 'bg-red-500';
    case 2: return 'bg-orange-400';
    case 3: return 'bg-yellow-300';
    case 4: return 'bg-green-500';
    default: return 'bg-white';
  }
};

const LevelBlock: React.FC<{ level: number }> = ({ level }) => {
  return (
    <div className="w-fit border mb-1">
      <div className="grid grid-cols-2 border border-black text-[10px] font-semibold">
        <div className={`w-6 h-6 flex items-center justify-center border border-black ${level === 1 ? getColor(level) : 'bg-white'}`}>1</div>
        <div className={`w-6 h-6 flex items-center justify-center border border-black ${level === 2 ? getColor(level) : 'bg-white'}`}>2</div>
        <div className={`w-6 h-6 flex items-center justify-center border border-black ${level === 4 ? getColor(level) : 'bg-white'}`}>4</div>
        <div className={`w-6 h-6 flex items-center justify-center border border-black ${level === 3 ? getColor(level) : 'bg-white'}`}>3</div>
      </div>
    </div>
  );
};

function SkillsMatrix() {
  const [stations, setStations] = useState<Station[]>([]);
  const [allOperators, setAllOperators] = useState<Operator[]>([]);
  const [operatorSkills, setOperatorSkills] = useState<OperatorSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(null);
  const [mainLines, setMainLines] = useState<MainLine[]>([]);
  const [selectedMainLine, setSelectedMainLine] = useState<number | null>(null);
  const [subLines, setSubLines] = useState<{ id: number; name: string }[]>([]);
  const [selectedSubLine, setSelectedSubLine] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 300);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [operatorsRes, skillsRes, departmentsRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/employees/'),
          axios.get('http://127.0.0.1:8000/operator-skills/'),
          axios.get('http://127.0.0.1:8000/api/departments/')
        ]);

        setAllOperators(operatorsRes.data);
        setOperatorSkills(skillsRes.data);
        const depts = departmentsRes.data;
        setDepartments(depts);
        if (depts.length > 0) {
          setSelectedDepartment(depts[0].id);
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchMainLines = async () => {
      if (selectedDepartment) {
        try {
          const res = await axios.get(`http://127.0.0.1:8000/mainlines/${selectedDepartment}/`);
          const lines = res.data;
          setMainLines(lines);
          setSelectedMainLine(lines.length > 0 ? lines[0].id : null);
          setSelectedSubLine(null);
        } catch (error) {
          console.error("Error fetching main lines:", error);
          setMainLines([]);
          setSelectedMainLine(null);
          setSelectedSubLine(null);
        }
      } else {
        setMainLines([]);
        setSelectedMainLine(null);
        setSelectedSubLine(null);
      }
    };

    fetchMainLines();
  }, [selectedDepartment]);

  useEffect(() => {
    const fetchSubLines = async () => {
      if (selectedMainLine) {
        try {
          const res = await axios.get(`http://127.0.0.1:8000/sublines/${selectedMainLine}/`);
          const subs = res.data;
          setSubLines(subs);
          setSelectedSubLine(subs.length > 0 ? subs[0].id : null);
        } catch (err) {
          console.error('Error fetching sublines:', err);
          setSubLines([]);
          setSelectedSubLine(null);
        }
      } else {
        setSubLines([]);
        setSelectedSubLine(null);
      }
    };

    fetchSubLines();
  }, [selectedMainLine]);

  useEffect(() => {
    const fetchStations = async () => {
      if (selectedSubLine !== null) {
        try {
          const res = await axios.get(`http://127.0.0.1:8000/stations/${selectedSubLine}/`);
          setStations(res.data);
        } catch (err) {
          console.error('Error fetching stations:', err);
          setStations([]);
        }
      } else {
        setStations([]);
      }
    };

    fetchStations();
  }, [selectedSubLine]);

  const getOperatorSkillLevel = (operatorId: number, stationId: number) => {
    const skill = operatorSkills.find(
      skill => skill.operator === operatorId && skill.station === stationId
    );
    return skill ? parseInt(skill.skill_level.replace('Level ', '')) : 0;
  };

  // Filter operators based on selected stations (from dropdowns) and search term
  const filteredOperators = allOperators.filter(operator => {
    // Filter by search term if it exists
    const nameMatch = debouncedSearchTerm === '' || 
      operator.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    
    // Filter by selected stations (from dropdowns)
    const stationMatch = selectedSubLine 
      ? operatorSkills.some(skill => 
          skill.operator === operator.id && 
          stations.some(station => station.id === skill.station)
        )
      : true;
    
    return nameMatch && stationMatch;
  });

  if (loading) {
    return <div>Loading data...</div>;
  }

  return (
    <>
      <Nav />
      <div className="relative pt-20 px-4">
        {/* Filter Bar - Full width with search and dropdowns */}
        <div className="w-full mb-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search Bar */}
            <div className="flex-1 min-w-[250px]">
              <input
                type="text"
                placeholder="Search by operator name..."
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Department Dropdown */}
            <div className="w-48 min-w-[150px]">
              <select
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedDepartment ?? ''}
                onChange={(e) => setSelectedDepartment(Number(e.target.value))}
              >
                {/* <option value="">Select Department</option> */}
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* MainLine Dropdown */}
            {selectedDepartment && (
              <div className="w-48 min-w-[150px]">
                <select
                  className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedMainLine ?? ''}
                  onChange={(e) => setSelectedMainLine(Number(e.target.value))}
                >
                  {/* <option value="">Select Main Line</option> */}
                  {mainLines.map((line) => (
                    <option key={line.id} value={line.id}>
                      {line.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* SubLine Dropdown */}
            {selectedMainLine && subLines.length > 0 && (
              <div className="w-48 min-w-[150px]">
                <select
                  className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedSubLine ?? ''}
                  onChange={(e) => setSelectedSubLine(Number(e.target.value))}
                >
                  {/* <option value="">Select Sub Line</option> */}
                  {subLines.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
          <table className="min-w-full border-collapse">
            <thead className="bg-gray-100">
              <tr className="text-left font-semibold">
                <td className="border px-4 py-3">Line Name</td>
                <td className="border px-4 py-3">Operator Name</td>
                <td className="border px-4 py-3">Code</td>
                <td className="border px-4 py-3">DOJ</td>
                <td className="border px-4 py-3 bg-blue-100 text-center" colSpan={stations.length}>
                  Stations
                </td>
              </tr>
              <tr className="bg-white font-semibold">
                <td className="border px-4 py-3" rowSpan={3}>S.No.</td>
                <td className="border px-4 py-3" colSpan={3}>Station Name</td>
                {stations.map((station) => (
                  <td key={`station-${station.id}`} className="border px-3 py-2 text-center">
                    <span className="text-gray-900 font-medium">
                      {station.skill}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="bg-gray-50 text-gray-800">
                <td className="border px-4 py-3" colSpan={3}>Minimum Skill Required</td>
                {stations.map((station) => (
                  <td key={`skill-${station.id}`} className="border px-3 py-2 text-center font-medium">
                    {station.minimum_skill_required}
                  </td>
                ))}
              </tr>
              <tr className="bg-gray-50 text-gray-800">
                <td className="border px-4 py-3" colSpan={3}>Station Wise Minimum Operator Required</td>
                {stations.map((station) => (
                  <td key={`operator-${station.id}`} className="border px-3 py-2 text-center font-medium">
                    {station.min_operator_required}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-900">
              {filteredOperators.length > 0 ? (
                filteredOperators.map((operator, index) => (
                  <tr
                    key={`operator-${operator.id}`}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-gray-100'}
                  >
                    <td className="border px-4 py-3 text-center font-medium">{index + 1}</td>
                    <td className="border px-4 py-3 font-semibold">{operator.name}</td>
                    <td className="border px-4 py-3">{operator.card_no}</td>
                    <td className="border px-4 py-3 text-center">
                      {new Date(operator.joining_date).toLocaleDateString()}
                    </td>
                    {stations.map((station) => {
                      const skillLevel = getOperatorSkillLevel(operator.id, station.id);
                      const minRequiredLevel = station.minimum_skill_required
                        ? parseInt(station.minimum_skill_required.replace('Level ', ''))
                        : 0;

                      return (
                        <td
                          key={`cell-${operator.id}-${station.id}`}
                          className="border px-3 py-2 text-center"
                        >
                          {skillLevel > 0 && (
                            <>
                              <div className="flex justify-center">
                                <LevelBlock level={skillLevel} />
                              </div>
                              <div className={`text-xs font-bold mt-1 ${skillLevel >= minRequiredLevel ? 'text-green-700' : 'text-red-700'}`}>
                                {skillLevel >= minRequiredLevel ? 'Qualified' : 'Not Qualified'}
                              </div>
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4 + stations.length} className="border px-4 py-6 text-center text-gray-500">
                    {debouncedSearchTerm
                      ? "No operators found matching your search"
                      : "No operators available for selected stations"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default SkillsMatrix;