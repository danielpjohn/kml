import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import TrainingHistoryCard from './Components/TrainingHistoryCard/TrainingHistoryCard';
import SpeedometerCard from './Components/SpeedometerCard/SpeedometerCard';
import AttendanceCard from './Components/AttendanceCard/AttendanceCard';
import TestHistory from './Components/TestHistory/TestHistory';
import SubjectStatusCard from './Components/SubjectStatusCard/SubjectStatusCard';
import RefresherTrainingCard from './Components/RefresherTrainingCard/RefresherTrainingCard';
import EmployeeProgress from './Components/EmpPrpgressCard/EmpProgressCard';
import PdfViewerCard from './Components/PdfViewerCard/PdfViewerCard';
import EmployeeLevelCard from './Components/EmployeeLevelCard/EmployeeLevelCard';
import TestCard from './Components/TestCard/TestCard';
import YouTubeVideoList from './Components/YouTubeVideoCard/YouTubeVideoCard';
import Statistics from './Components/AttendanceStatistics/statistics';


// Components


interface VisitorData {
  name: string;
  purpose: string;
  company: string;
  host: string;
  checkedIn: string | null;
  checkedOut: string | null;
  color: string;
}

interface EmployeeData {
  name: string;
  employeeId: string;
  activity: string;
  location: string;
  checkedIn: string | null;
  checkedOut: string | null;
  color: string;
}

interface FormData {
  // Add your FormData interface properties here
}

const Training: React.FC = () => {
  const { name } = useParams<{ name?: string }>();
  const location = useLocation();
  const employeeName = location.state?.employeeName;

  const [selectedProfile, setSelectedProfile] = useState<string>(employeeName || "Albin");

  useEffect(() => {
    if (employeeName) {
      setSelectedProfile(employeeName);
    }
  }, [employeeName]);
  


  const employeeNames = [
    "Amit Sharma", "Priya Verma", "Ravi Kumar", "Neha Singh", "Suresh Iyer",
    "Vikram Patel", "Ananya Nair", "Manoj Mehta", "Sneha Reddy", "Rahul Choudhary",
    "Kiran Joshi", "Siddharth Rao", "Pooja Desai", "Arun Menon", "Meera Kapoor",
    "Tarun Bhatia", "Swati Saxena", "Deepak Malhotra", "Roshni Pillai", "Anil Agrawal"
  ];

  const trainingPool = [
    { topic: "Workplace Safety", date: "02-04-2023", duration: "1 Hr", faculty: "Nisha Yadav", type: "OJT", comments: "Good" },
    { topic: "Equipment Handling", date: "05-04-2023", duration: "2 Hr", faculty: "Monica Sai", type: "Classroom", comments: "Excellent" },
    { topic: "Fire Safety Training", date: "12-06-2023", duration: "1.5 Hr", faculty: "Monica Sai", type: "Practical", comments: "Important" },
    { topic: "First Aid Basics", date: "18-07-2023", duration: "2 Hr", faculty: "Monica Sai", type: "Classroom", comments: "Very useful" },
    { topic: "Lean Manufacturing", date: "25-08-2023", duration: "1 Hr", faculty: "Sonam Sony", type: "OJT", comments: "Efficient" },
    { topic: "Cybersecurity Awareness", date: "30-09-2023", duration: "1.5 Hr", faculty: "Sonam Sony", type: "Online", comments: "Essential" },
    { topic: "Project Management Basics", date: "10-10-2023", duration: "2 Hr", faculty: "Nisha Yadav", type: "Workshop", comments: "Informative" },
    { topic: "Soft Skills Development", date: "15-11-2023", duration: "1 Hr", faculty: "Nisha Yadav", type: "Classroom", comments: "Good communication" },
  ];

  // Function to get 2 random trainings
  const getRandomTrainings = () => {
    const shuffled = trainingPool.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 2).map((training, index) => ({ id: index + 1, ...training }));
  };

  const generateTrainingData = (name: string) => ({
    employeeName: name,
    department: ["Manufacturing", "Quality Control", "Engineering", "HR", "IT"][Math.floor(Math.random() * 5)],
    skillLevel: Math.floor(Math.random() * 5) + 1,
    totalExperience: `${Math.floor(Math.random() * 10) + 1} Years`,
    dateOfJoining: `${Math.floor(Math.random() * 28) + 1}/0${Math.floor(Math.random() * 9) + 1}/20${Math.floor(Math.random() * 15) + 10}`,
    eCode: `EMP${Math.floor(Math.random() * 9000) + 1000}`,
    skilledArea: ["Welding", "Testing", "Design", "Management", "Coding"][Math.floor(Math.random() * 5)],
    supervisorName: ["Albin", "Febin", "Joel", "Daneil", "Abhijith"][Math.floor(Math.random() * 5)],
    trainings: getRandomTrainings()
  });

  const employeeTrainingData = Object.fromEntries(
    employeeNames.map((name) => [name, generateTrainingData(name)])
  );

  // Get the selected employee's training data
  const selectedEmployeeTraining = employeeTrainingData[selectedProfile] || null;

  const navigate = useNavigate();
  
  const navigateSkillMatrix = () => {
    navigate('/SkillsMatrix');
  };

  const navigateMaster = () => {
    navigate('/MasterTable');
  };

  const navHome = () => {
    navigate('/digital');
  };

  const navEmployee = () => {
    navigate('/EmployeeEvaluationForm');
  };

  const navlevel = () => {
    navigate('/LevelWiseDashboard');
  };

  const subjectsData = [
    { siNo: 1, subject: "Know your Company", status: "Completed", date: "2025-03-30" },
    { siNo: 2, subject: "Safety Dojo", status: "Completed", date: "2025-03-29" },
    { siNo: 3, subject: "Senses Dojo", status: "Upcoming", date: "2025-03-31" },
  ];

  const trainingsData = [
    { siNo: 1, topic: "Know your Company", status: "Upcoming", date: "2025-09-30" },
    { siNo: 2, topic: "Safety Dojo", status: "Upcoming", date: "2025-10-01" },
    { siNo: 3, topic: "Senses Dojo", status: "Pending", date: "Not Fixed" },
  ];

  const pdfs = [
    { name: "1) Know your Company", url: "/pdf/1 Know your Company.pdf" },
    { name: "2) Safety Dojo", url: "/pdf/2 Safety Dojo.pdf" },
    { name: "3) Senses Dojo", url: "/pdf/3 Senses Dojo.pdf" },
    { name: "4) Product Dojo", url: "/pdf/4 Product Dojo.pdf" },
    { name: "5) Production Rule Dojo", url: "/pdf/5 Production Rule Dojo.pdf" },
    { name: "6) Process Dojo", url: "/pdf/6 Process Dojo.pdf" },
    { name: "7) Quality Dojo", url: "/pdf/7 Quality Dojo.pdf" },
    { name: "8) Maintenance Dojo", url: "/pdf/8 Maintenance Dojo.pdf" },
  ];

  return (
    <div className="flex flex-col p-5 bg-white">
      <div className="flex justify-between items-center w-full">
        <div className="flex-1 flex items-center text-left text-lg font-bold uppercase tracking-wider bg-gradient-to-br from-[#1e1e2f] to-[#292941] p-2.5 rounded-tl-lg rounded-br-lg shadow-lg text-white mr-5">
          <div>NL TECHNOLOGIES</div>
          <h1 className="text-lg ml-[25%]">DOJO 2.0 Training</h1>
        </div>
        <div>
          <button 
            onClick={navigateSkillMatrix} 
            className="bg-[#16163e] text-white border-none py-2 px-4 rounded cursor-pointer mr-2.5 text-sm hover:bg-[#1a252f]"
          >
            Skill Matrix
          </button>
          <button 
            onClick={navigateMaster} 
            className="bg-[#16163e] text-white border-none py-2 px-4 rounded cursor-pointer mr-2.5 text-sm hover:bg-[#1a252f]"
          >
            Master
          </button>
          <button 
            onClick={navEmployee} 
            className="bg-[#16163e] text-white border-none py-2 px-4 rounded cursor-pointer mr-2.5 text-sm hover:bg-[#1a252f]"
          >
            Employee
          </button>
          <button 
            onClick={navlevel} 
            className="bg-[#16163e] text-white border-none py-2 px-4 rounded cursor-pointer mr-2.5 text-sm hover:bg-[#1a252f]"
          >
            Machine Allocation
          </button>
          <button 
            onClick={navHome} 
            className="bg-[#16163e] text-white border-none py-2 px-4 rounded cursor-pointer mr-2.5 text-sm hover:bg-[#1a252f]"
          >
            Home
          </button>
        </div>
      </div>
      
      <div className="flex flex-col gap-3 flex-1">
        {selectedEmployeeTraining ? (
          <TrainingHistoryCard
            employeeName={selectedEmployeeTraining.employeeName}
            department={selectedEmployeeTraining.department}
            skillLevel={selectedEmployeeTraining.skillLevel}
            totalExperience={selectedEmployeeTraining.totalExperience}
            dateOfJoining={selectedEmployeeTraining.dateOfJoining}
            eCode={selectedEmployeeTraining.eCode}
            skilledArea={selectedEmployeeTraining.skilledArea}
            supervisorName={selectedEmployeeTraining.supervisorName}
            trainings={selectedEmployeeTraining.trainings}
          />
        ) : (
          <p>No training data available for this employee.</p>
        )}
        
        <div className="flex justify-between gap-3">
          <SpeedometerCard
            selectedProfile={selectedProfile}
            onProfileChange={setSelectedProfile}
          />
          <AttendanceCard selectedProfile={selectedProfile} />
        </div>
        
        <TestHistory />
        
        <div className="flex justify-between gap-3">
          <SubjectStatusCard subjects={subjectsData} />
          <RefresherTrainingCard trainings={trainingsData} />
        </div>
        
        <div className="flex justify-between gap-3">
          <EmployeeProgress selectedProfile={selectedProfile} />
          <PdfViewerCard pdfFiles={pdfs} />
          <EmployeeLevelCard selectedProfile={selectedProfile} />
        </div>
        
        <div className="flex justify-between gap-3">
          <TestCard selectedProfile={selectedProfile} />
          <YouTubeVideoList
            header="Training Videos"
            videos={[
              { videoId: "ONSgr0l8Hac", title: "React Tutorial" },
              { videoId: "bHEdQWEtyKY", title: "Modern React" },
              { videoId: "XcUpTPbY4Wg", title: "Next js" },
            ]}
          />
          <Statistics selectedProfile={selectedProfile} />
        </div>
      </div>
    </div>
  );
};

export default Training;