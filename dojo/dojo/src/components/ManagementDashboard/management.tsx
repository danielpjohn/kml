// import React, { useState, useEffect } from "react";
// import TrainingSummaryCard from "./Card/Cardprops";
// import Training from "./Graphs/OprTraining-JoinedvsTrained/train";
// import Plan from "./Graphs/NoOftrainingPlanvsActual/plan";
// import Defects from "./Graphs/ManRelatedDefectsTrend/defects";
// import DefectsRejected from "./Graphs/ManRelatedDefectsInternal/defectsRejected";
// import MyTable from "./Graphs/ActionPlanned/mytable";
// import { useNavigate, useLocation } from "react-router-dom";
// import PlanTwo from "./Graphs/NoOftrainingPlanvsActual2/plan2";
// import axios from "axios";
// import Nav from '../HomeNav/nav';


// interface CardData {
//   number: number;
//   text: string;
//   bgColor: string;
// }

// interface TrainingSummary {
//   new_operators_joined: number;
//   new_operators_trained: number;
//   total_trainings_planned: number;
//   total_trainings_actual: number;
// }

// interface DefectSummary {
//   id: number;
//   category: string;
//   month: string;
//   total_defects: number;
//   ctq_defects: number;
//   tier1_total_defects: number;
//   tier1_ctq_defects: number;
//   total_internal_rejection: number;
//   ctq_internal_rejection: number;
// }

// const API_BASE_URL = "http://127.0.0.1:8000";

// const Management: React.FC = () => {
//   const [selectedPlant, setSelectedPlant] = useState("All Plants");
//   const [showSettings, setShowSettings] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [defectsLoading, setDefectsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const location = useLocation();
//   const navigate = useNavigate();

//   const [trainingData, setTrainingData] = useState<CardData[]>([
//     { number: 0, text: "New Operators Joined", bgColor: "#3498db" },
//     { number: 0, text: "New Opr. Trained", bgColor: "#3498db" },
//     { number: 0, text: "Total Trainings Plan", bgColor: "#8e44ad" },
//     { number: 0, text: "Total Trainings Act", bgColor: "#8e44ad" }
//   ]);

//   const [defectsData, setDefectsData] = useState<CardData[]>([
//     { number: 0, text: "Toatal Defects at MSIL", bgColor: "#143555" },
//     { number: 0, text: "CTQ Defects at MSIL", bgColor: "#143555" },
//     { number: 0, text: "Toatal Defects at Tier-1", bgColor: "#6c6714" },
//     { number: 0, text: "CTQ Defects at Tier-1", bgColor: "#6c6714" },
//     { number: 0, text: "Total Internal Rejection", bgColor: "#5d255d" },
//     { number: 0, text: "CTQ Internal Rejection", bgColor: "#5d255d" }
//   ]);

//   const [operatorsTrainingData] = useState([
//     { month: "Jan 2024", operatorsJoined: 10, operatorsTrained: 5 },
//     { month: "Feb 2024", operatorsJoined: 20, operatorsTrained: 15 },
//     { month: "Mar 2024", operatorsJoined: 15, operatorsTrained: 10 },
//     { month: "Apr 2024", operatorsJoined: 30, operatorsTrained: 25 },
//     { month: "May 2024", operatorsJoined: 25, operatorsTrained: 20 },
//     { month: "Jun 2024", operatorsJoined: 35, operatorsTrained: 30 }
//   ]);

//   useEffect(() => {
//     if (location.state?.showSettings) {
//       setShowSettings(true);
//       window.history.replaceState({}, document.title);
//     }
//   }, [location]);

//   useEffect(() => {
//   const fetchTrainingSummary = async () => {
//     try {
//       setIsLoading(true);
//       const response = await axios.get<TrainingSummary>(`${API_BASE_URL}/training-summary/`);

//       // console.log("Training Summary Response:", response.data); 

//       const { 
//         new_operators_joined, 
//         new_operators_trained, 
//         total_trainings_planned, 
//         total_trainings_actual 
//       } = response.data;

//       setTrainingData([
//         { number: new_operators_joined || 0, text: "New Operators Joined", bgColor: "#3498db" },
//         { number: new_operators_trained || 0, text: "New Opr. Trained", bgColor: "#3498db" },
//         { number: total_trainings_planned || 0, text: "Total Trainings Plan", bgColor: "#8e44ad" },
//         { number: total_trainings_actual || 0, text: "Total Trainings Act", bgColor: "#8e44ad" }
//       ]);
//       setIsLoading(false);
//     } catch (err) {
//       // console.error("Error fetching training summary:", err);
//       setError("Failed to load training data");
//       setIsLoading(false);
//     }
//   };

//   const fetchDefectsSummary = async () => {
//   try {
//     setDefectsLoading(true);
//     const response = await axios.get<DefectSummary[]>(`${API_BASE_URL}/unified-defect-reports/`, {
//       params: {
//         category: selectedPlant === "All Plants" ? "All Plants" : "MSIL"
//       }
//     });
    
//     // Handle array response - take the first item or use default values
//     const defectData = response.data[0] || {
//       total_defects: 0,
//       ctq_defects: 0,
//       tier1_total_defects: 0,
//       tier1_ctq_defects: 0,
//       total_internal_rejection: 0,
//       ctq_internal_rejection: 0
//     };

//     setDefectsData([
//       { number: defectData.total_defects || 0, text: "Total Defects at MSIL", bgColor: "#143555" },
//       { number: defectData.ctq_defects || 0, text: "CTQ Defects at MSIL", bgColor: "#143555" },
//       { number: defectData.tier1_total_defects || 0, text: "Total Defects at Tier-1", bgColor: "#6c6714" },
//       { number: defectData.tier1_ctq_defects || 0, text: "CTQ Defects at Tier-1", bgColor: "#6c6714" },
//       { number: defectData.total_internal_rejection || 0, text: "Total Internal Rejection", bgColor: "#5d255d" },
//       { number: defectData.ctq_internal_rejection || 0, text: "CTQ Internal Rejection", bgColor: "#5d255d" }
//     ]);
//     setDefectsLoading(false);
//   } catch (err) {
//     // console.error("Error fetching defects summary:", err); 
//     setError("Failed to load defects data");
//     setDefectsLoading(false);
//   }
// };

//   fetchTrainingSummary();
//   fetchDefectsSummary();
// }, [selectedPlant]);


//   const navTo = (path: string) => navigate(path);

//   if (isLoading || defectsLoading) {
//     return <div className="p-4">Loading data...</div>;
//   }

//   if (error) {
//     return <div className="p-4 text-red-500">{error}</div>;
//   }

//   return (
//     <div className="min-h-screen">
//       {/* <Nav /> */}
//       <div className="w-full max-w-full overflow-hidden p-4 box-border">
//         <div className="flex justify-between items-center w-full mb-2">
//           {/* <div className="flex-1 text-left">
//             <h1 className="text-lg font-bold uppercase tracking-wider bg-gradient-to-r from-gray-800 to-gray-900 p-2 rounded-tl-lg rounded-br-lg shadow-md text-white w-11/12 font-sans">
//               Management Reviews - Digital Dashboard
//             </h1>
//           </div> */}
//           {/* <div className="flex items-center space-x-2">
//             {['/DashboardRedirect', '/SkillsMatrix', '/MasterTable', '/LevelWiseDashboard', '/EmployeeEvaluationForm', '/methodsettings']
//               .map((path, i) => (
//                 <button
//                   key={i}
//                   onClick={() => navTo(path)}
//                   className="bg-indigo-900 text-white px-4 py-2 rounded hover:bg-gray-800 text-sm"
//                 >
//                   {path.split('/')[1].replace(/([A-Z])/g, ' $1').trim()}
//                 </button>
//               ))}
//             <select
//               className="px-3 py-2 rounded border border-gray-300 bg-white text-sm shadow-sm hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
//               value={selectedPlant}
//               onChange={(e) => setSelectedPlant(e.target.value)}
//             >
//               <option value="All Plants">All Plants</option>
//               {[1, 2, 3].map((plant) => (
//                 <option key={plant} value={`Plant ${plant}`}>
//                   Plant {plant}
//                 </option>
//               ))}
//             </select>
//           </div> */}
//         </div>
//           <div className="w-full flex flex-col">
//             <div className="">
//               <h4 className="text-base text-center font-bold uppercase p-2 bg-gradient-to-r from-gray-800 to-gray-900 rounded shadow-md text-white mb-4">
//                 Management Review Dashboard
//               </h4>
//             </div>
//             <div className="flex w-full gap-2 box-border">
//               <div className="w-1/4 flex flex-col gap-8">
//                 <div className="w-full box-border">
//                   <TrainingSummaryCard title="Training Summary" data={trainingData} />
//                 </div>
//                 <div className="w-full box-border">
//                   <TrainingSummaryCard title="Man Related Defects" data={defectsData} />
//                 </div>
//               </div>
//               <div className="w-4/5 flex flex-col gap-3">
//                 <div className="flex w-full gap-4">
//                   <div className="flex-1 min-w-0 h-56 shadow-lg overflow-hidden p-0.5">
//                     <Training selectedPlant={selectedPlant}  />
//                   </div>
//                   <div className="flex-1 min-w-0 h-56 shadow-lg overflow-hidden p-0.5">
//                     <Plan selectedPlant={selectedPlant} />
//                   </div>
//                 </div>
//                 <div className="flex w-full gap-4">
//                   <div className="flex-1 min-w-0 h-52 shadow-lg overflow-hidden p-0.5">
//                     <Defects selectedPlant={selectedPlant} />
//                   </div>
//                   <div className="flex-1 min-w-0 h-52 shadow-lg overflow-hidden p-0.5">
//                     <DefectsRejected selectedPlant={selectedPlant} />
//                   </div>
//                 </div>
//                 <div className="flex w-full gap-4">
//                   <div className="flex-1 min-w-0 h-50 shadow-lg overflow-hidden p-0.5">
//                     <MyTable />
//                   </div>
//                   <div className="flex-1 min-w-0 h-50 shadow-lg overflow-hidden p-0.5">
//                     <PlanTwo selectedPlant={selectedPlant} />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//       </div>
//     </div>
//   );
// };

// export default Management;



import React, { useEffect } from "react";
import TrainingSummaryCard from "./Card/Cardprops";
import Training from "./Graphs/OprTraining-JoinedvsTrained/train";
import Plan from "./Graphs/NoOftrainingPlanvsActual/plan";
import Defects from "./Graphs/ManRelatedDefectsTrend/defects";
import DefectsRejected from "./Graphs/ManRelatedDefectsInternal/defectsRejected";
import MyTable from "./Graphs/ActionPlanned/mytable";
import PlanTwo from "./Graphs/NoOftrainingPlanvsActual2/plan2";
import Nav from "../HomeNav/nav";

const Management: React.FC = () => {
  useEffect(() => {
        window.scrollTo(0, 0);
    } ,[location]);
  return (
    <>
      <Nav />
      <div className="w-full min-h-screen p-2 sm:p-4 box-border pt-16 bg-gray-50">
        <div className="w-full mx-auto flex flex-col px-2 sm:px-4">
          <div className="bg-black mb-4 md:mb-6">
            <h4 className="text-2xl md:text-3xl font-bold text-white py-5 text-center">
              Management Review Dashboard
            </h4>
          </div>

          <div className="flex flex-col lg:flex-row w-full gap-3 md:gap-4">
            {/* Left column - Summary Cards */}
            <div className="w-full lg:w-[30%] xl:w-[25%] flex flex-col gap-3 md:gap-4">
              <div className="w-full">
                <TrainingSummaryCard
                  title="Training Summary"
                  getUrl="http://127.0.0.1:8000/current-month/training-data/"
                  cardColors={["#3498db", "#3498db", "#8e44ad", "#8e44ad"]}
                  subtopics={[
                    { dataKey: "new_operators_joined", displayText: "New Operators Joined" },
                    { dataKey: "new_operators_trained", displayText: "New Opr. Trained" },
                    { dataKey: "total_training_plans", displayText: "Total Trainings Plan" },
                    { dataKey: "total_trainings_actual", displayText: "Total Trainings Act" }
                  ]} />
              </div>
              <div className="w-full">
                <TrainingSummaryCard
                  title="Man Related Defects"
                  getUrl="http://127.0.0.1:8000/current-month/defects-data/"
                  cardColors={["#143555", "#143555", "#6c6714", "#6c6714", "#5d255d", "#5d255d"]}
                  subtopics={[
                    { dataKey: "total_defects_msil", displayText: "Total Defects at MSIL" },
                    { dataKey: "ctq_defects_msil", displayText: "CTQ Defects at MSIL" },
                    { dataKey: "total_defects_tier1", displayText: "Total Defects at Tier-1" },
                    { dataKey: "ctq_defects_tier1", displayText: "CTQ Defects at Tier-1" },
                    { dataKey: "total_internal_rejection", displayText: "Total Internal Rejection" },
                    { dataKey: "ctq_internal_rejection", displayText: "CTQ Internal Rejection" }
                  ]} />
              </div>
            </div>

            {/* Right column - Graphs */}
            <div className="w-full lg:w-[70%] xl:w-[75%] flex flex-col gap-3 md:gap-4">
              {/* First row of graphs */}
              <div className="flex flex-col sm:flex-row w-full gap-3 md:gap-4">
                <div className="flex-1 min-w-0 h-64 sm:h-56 shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <Training />
                </div>
                <div className="flex-1 min-w-0 h-64 sm:h-56 shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <Plan />
                </div>
              </div>

              {/* Second row of graphs */}
              <div className="flex flex-col sm:flex-row w-full gap-3 md:gap-4">
                <div className="flex-1 min-w-0 h-60 sm:h-52 shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <Defects />
                </div>
                <div className="flex-1 min-w-0 h-60 sm:h-52 shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <DefectsRejected />
                </div>
              </div>

              {/* Third row of graphs */}
              <div className="flex flex-col sm:flex-row w-full gap-3 md:gap-4">
                <div className="flex-1 min-w-0 h-auto shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <MyTable />
                </div>
                <div className="flex-1 min-w-0 h-auto shadow-lg rounded-lg overflow-hidden bg-white p-1">
                  <PlanTwo />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Management;