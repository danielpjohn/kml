import { useState, useEffect } from "react";
import Nav from "../HomeNav/nav";
import CardProps from "./AdvanceCard/Cardprops";
import Absenteeism from "./Graphs/Absenteeism/absenteeism";
import AttritionTrendChart from "./Graphs/Attrition/attrition";
import BufferManpowerAvailability from "./Graphs/BufferManpowerAvailability/BufferManpower";
import OperatorStats from "./OperatorStats/OperatorStatsRedirect";
import ManpowerTrendChart from "./Graphs/Manpower/Manpower";
import ManpowerActions from "./ManpowerActions/ManpowerActions";
import MonthPlanning from "./Graphs/MonthPlanning/MonthPlanning";

interface FactoryStructure {
  id: number;
  factory_name: string;
  shop_floors: {
    id: number;
    shopfloor_name: string;
    lines: {
      id: number;
      line_name: string;
      stations: {
        id: number;
        station_name: string;
      }[];
    }[];
  }[];
}

interface PlanData {
  ctq_l1?: number;
  ctq_l2?: number;
  ctq_l3?: number;
  ctq_l4?: number;
  ctq_plan_total?: number;
  ctq_actual_total?: number;
  pdi_l1?: number;
  pdi_l2?: number;
  pdi_l3?: number;
  pdi_l4?: number;
  pdi_plan_total?: number;
  pdi_actual_total?: number;
}

const Advanced = () => {
  const [factoryStructures, setFactoryStructures] = useState<FactoryStructure[]>([]);
  const [selectedFactory, setSelectedFactory] = useState<number | null>(null);
  const [selectedShopFloor, setSelectedShopFloor] = useState<number | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("January");
  const [planData, setPlanData] = useState<PlanData | null>(null);
  const [loading, setLoading] = useState({
    factories: true,
    planData: false
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFactoryStructures = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/factory-structures/");
        if (!response.ok) throw new Error("Failed to fetch factory structures");

        const structures = await response.json();
        setFactoryStructures(structures);
        if (structures.length > 0) setSelectedFactory(structures[0].id);
      } catch (err) {
        console.error("Error fetching factory structures:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(prev => ({ ...prev, factories: false }));
      }
    };

    fetchFactoryStructures();
  }, []);

  useEffect(() => {
    if (!selectedStation || !selectedMonth || selectedDepartment === "all") {
      setPlanData(null);
      return;
    }

    const fetchPlanData = async () => {
      setLoading(prev => ({ ...prev, planData: true }));
      try {
        const params = new URLSearchParams({
          month: selectedMonth,
          station_id: selectedStation.toString(),
          type: selectedDepartment.toLowerCase()
        });

        const response = await fetch(
          `http://127.0.0.1:8000/get-plan-data/?${params.toString()}`
        );

        if (!response.ok) throw new Error("Failed to fetch plan data");

        const data = await response.json();
        setPlanData(data);
      } catch (err) {
        console.error("Error:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setPlanData(null);
      } finally {
        setLoading(prev => ({ ...prev, planData: false }));
      }
    };

    fetchPlanData();
  }, [selectedStation, selectedMonth, selectedDepartment]);

  const handleSelectChange = (type: string, value: string) => {
    const numValue = value ? parseInt(value) : null;

    switch (type) {
      case "factory":
        setSelectedFactory(numValue);
        setSelectedShopFloor(null);
        setSelectedLine(null);
        setSelectedStation(null);
        setPlanData(null);
        break;
      case "shopFloor":
        setSelectedShopFloor(numValue);
        setSelectedLine(null);
        setSelectedStation(null);
        setPlanData(null);
        break;
      case "line":
        setSelectedLine(numValue);
        setSelectedStation(null);
        setPlanData(null);
        break;
      case "station":
        setSelectedStation(numValue);
        break;
      case "department":
        setSelectedDepartment(value || "all");
        break;
      case "month":
        setSelectedMonth(value);
        break;
    }
  };

  const buildManpowerTrendUrl = () => {
    if (!selectedStation || !selectedMonth || selectedDepartment === "all") return "";

    const params = new URLSearchParams({
      month: selectedMonth,
      station_id: selectedStation.toString(),
      type: selectedDepartment.toLowerCase()
    });

    return `http://127.0.0.1:8000/get-plan-data/?${params.toString()}`;
  };

  const manpowerShortageActions = [
    "Buffer manpower planning",
    "Salary revision",
    "Special perks",
  ];

  const getOptions = (type: string) => {
    switch (type) {
      case "factory":
        return factoryStructures.map(f => ({ value: f.id, label: f.factory_name }));
      case "shopFloor":
        if (!selectedFactory) return [];
        const factory = factoryStructures.find(f => f.id === selectedFactory);
        return factory?.shop_floors?.map(sf => ({ value: sf.id, label: sf.shopfloor_name })) || [];
      case "line":
        if (!selectedFactory || !selectedShopFloor) return [];
        const shopFloor = factoryStructures
          .find(f => f.id === selectedFactory)
          ?.shop_floors?.find(sf => sf.id === selectedShopFloor);
        return shopFloor?.lines?.map(l => ({ value: l.id, label: l.line_name })) || [];
      case "station":
        if (!selectedFactory || !selectedShopFloor || !selectedLine) return [];
        const line = factoryStructures
          .find(f => f.id === selectedFactory)
          ?.shop_floors?.find(sf => sf.id === selectedShopFloor)
          ?.lines?.find(l => l.id === selectedLine);
        return line?.stations?.map(s => ({ value: s.id, label: s.station_name })) || [];
      case "department":
        return [
          { value: "all", label: "All Departments" },
          { value: "ctq", label: "CTQ" },
          { value: "pdi", label: "PDI" }
        ];
      case "month":
        return [
          { value: "January", label: "January" },
          { value: "February", label: "February" },
          { value: "March", label: "March" },
          { value: "April", label: "April" },
          { value: "May", label: "May" },
          { value: "June", label: "June" },
          { value: "July", label: "July" },
          { value: "August", label: "August" },
          { value: "September", label: "September" },
          { value: "October", label: "October" },
          { value: "November", label: "November" },
          { value: "December", label: "December" }
        ];
      default:
        return [];
    }
  };

  const renderSelect = (type: string, label: string) => {
    const options = getOptions(type);
    const value = {
      factory: selectedFactory,
      shopFloor: selectedShopFloor,
      line: selectedLine,
      station: selectedStation,
      department: selectedDepartment,
      month: selectedMonth
    }[type] || "";

    const isDisabled = options.length === 0 ||
      (type === "shopFloor" && !selectedFactory) ||
      (type === "line" && (!selectedFactory || !selectedShopFloor)) ||
      (type === "station" && (!selectedFactory || !selectedShopFloor || !selectedLine));

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <select
          className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          onChange={(e) => handleSelectChange(type, e.target.value)}
          value={value}
          disabled={isDisabled}
        >
          {type === "department" || type === "month" ? (
            options.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))
          ) : (
            <>
              <option value="">{isDisabled ? "No options available" : `Select ${label}`}</option>
              {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </>
          )}
        </select>
      </div>
    );
  };

  const getCardData = () => {
    if (loading.planData) return { url: "", data: null, loading: true };
    if (!planData || !selectedStation || !selectedMonth || selectedDepartment === "all") return { url: "", data: null, loading: false };

    return {
      url: buildManpowerTrendUrl(),
      data: planData,
      loading: false
    };
  };

  const cardData = getCardData();

  const getCardSubtopics = () => {
    if (selectedDepartment === "all") return [];
    
    const prefix = selectedDepartment.toLowerCase();
    return [
      { dataKey: `${prefix}_l1`, displayText: `${selectedDepartment.toUpperCase()} L1` },
      { dataKey: `${prefix}_l2`, displayText: `${selectedDepartment.toUpperCase()} L2` },
      { dataKey: `${prefix}_l3`, displayText: `${selectedDepartment.toUpperCase()} L3` },
      { dataKey: `${prefix}_l4`, displayText: `${selectedDepartment.toUpperCase()} L4` },
      { dataKey: `${prefix}_plan_total`, displayText: `${selectedDepartment.toUpperCase()} Plan Total` },
      { dataKey: `${prefix}_actual_total`, displayText: `${selectedDepartment.toUpperCase()} Actual Total` },
    ];
  };

  if (loading.factories) {
    return (
      <>
        <Nav />
        <div className="w-full mx-auto flex flex-col px-2 sm:px-4">
          <div className="bg-black mb-4 md:mb-6">
            <h4 className="text-2xl md:text-3xl font-bold text-white text-center py-5">
              Advanced Manpower Planning Dashboard
            </h4>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="text-lg">Loading factory data...</div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Nav />
        <div className="w-full mx-auto flex flex-col px-2 sm:px-4">
          <div className="bg-black mb-4 md:mb-6">
            <h4 className="text-2xl md:text-3xl font-bold text-white text-center py-5">
              Advanced Manpower Planning Dashboard
            </h4>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="text-lg text-red-600">Error: {error}</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Nav />
      <div className="w-full mx-auto flex flex-col px-2 sm:px-4">
        <div className="bg-black mb-4 md:mb-6">
          <h4 className="text-2xl md:text-3xl font-bold text-white text-center py-5">
            Advanced Manpower Planning Dashboard
          </h4> 
        </div>

        {/* Mobile Layout */}
        <div className="lg:hidden flex flex-col gap-4">
          <div className="w-full">
            {cardData.loading ? (
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-center">Loading plan data...</div>
              </div>
            ) : cardData.data ? (
              <CardProps
                subtopics={getCardSubtopics()}
                data={cardData.data}
                loading={cardData.loading}
                cardColors={["#1f1f1f", "#0056b3", "#0056b3", "#1f1f1f", "#10b981", "#ef4444"]}
              />
            ) : (
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-center text-gray-500">
                  {selectedDepartment === "all" ? 
                    "Please select a specific department to view data" : 
                    "Please select Factory, Shop Floor, Line, Station, Department, and Month to view data"}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex flex-col gap-3 sm:gap-4">
              {renderSelect("factory", "Factory")}
              {renderSelect("shopFloor", "Shop Floor")}
              {renderSelect("line", "Line")}
              {renderSelect("station", "Station")}
              {renderSelect("department", "Department")}
              {renderSelect("month", "Month")}
            </div>
          </div>

          <div className="flex-1">
            <OperatorStats
              factoryId={selectedFactory}
              departmentId={selectedDepartment}
              selectedStation={selectedStation}
              selectedMonth={selectedMonth}
            />
          </div>

          <div className="flex flex-col gap-4">
            <ManpowerTrendChart
              departmentId={selectedDepartment}
              selectedMonth={selectedMonth}
              selectedStation={selectedStation}
            />
            <AttritionTrendChart selectedMonth={selectedMonth} factoryId={0} departmentId={0} selectedStation={0}  />
            <BufferManpowerAvailability factoryId={0} departmentId={0} />
            <Absenteeism factoryId={0} departmentId={0} />
          </div>
          <div className="flex flex-col gap-4">
            <MonthPlanning
              factoryId={selectedFactory}
              departmentId={selectedDepartment}
              selectedMonth={selectedMonth}
              selectedStation={selectedStation}
            /></div>

        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:flex flex-row gap-4 md:gap-6 p-2">
          <div className="flex-1 flex flex-col gap-4 md:gap-6 min-w-[60%]">
            <div className="w-full">
              {cardData.loading ? (
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                  <div className="text-center">Loading plan data...</div>
                </div>
              ) : cardData.data ? (
                <CardProps
                  subtopics={getCardSubtopics()}
                  data={cardData.data}
                  loading={cardData.loading}
                  cardColors={["#1f1f1f", "#0056b3", "#0056b3", "#1f1f1f", "#10b981", "#ef4444"]}
                />
              ) : (
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                  <div className="text-center text-gray-500">
                    {selectedDepartment === "all" ? 
                      "Please select a specific department to view data" : 
                      "Please select Factory, Shop Floor, Line, Station, Department, and Month to view data"}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 md:gap-6 min-w-0 overflow-x-auto">
              <div className="flex flex-col xl:flex-row gap-4 md:gap-6 min-w-[800px] xl:min-w-0">
                <div className="w-full xl:w-1/2">
                  <ManpowerTrendChart
                    departmentId={selectedDepartment}
                    selectedMonth={selectedMonth}
                    selectedStation={selectedStation}
                  />
                </div>
                <div className="w-full xl:w-1/2">
                  <AttritionTrendChart factoryId={0} departmentId={0} selectedStation={0} selectedMonth={""} />
                </div>
              </div>

              <div className="flex flex-col xl:flex-row gap-4 md:gap-6 min-w-[800px] xl:min-w-0">
                <div className="w-full xl:w-1/2">
                  <BufferManpowerAvailability factoryId={0} departmentId={0} />
                </div>
                <div className="w-full xl:w-1/2">
                  <Absenteeism factoryId={0} departmentId={0}  />
                </div>
              </div>
              <div className="w-full">
                <MonthPlanning
                  factoryId={selectedFactory}
                  departmentId={selectedDepartment}
                  selectedMonth={selectedMonth}
                  selectedStation={selectedStation}
                /></div>
            </div>
          </div>

          <div className="w-[20%] min-w-[300px] flex flex-col gap-4 sm:gap-6 pt-0 sm:pt-6 overflow-y-auto">
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex flex-col gap-3 sm:gap-4">
                {renderSelect("factory", "Factory")}
                {renderSelect("shopFloor", "Shop Floor")}
                {renderSelect("line", "Line")}
                {renderSelect("station", "Station")}
                {renderSelect("department", "Department")}
                {renderSelect("month", "Month")}
              </div>
            </div>
            <div className="flex-1">
              <OperatorStats
                factoryId={selectedFactory}
                departmentId={selectedDepartment}
                selectedStation={selectedStation}
                selectedMonth={selectedMonth}
              />
            </div>
            <div className="flex-1">
              <ManpowerActions
                title="Actions Planned for Manpower Shortage"
                data={manpowerShortageActions}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Advanced;