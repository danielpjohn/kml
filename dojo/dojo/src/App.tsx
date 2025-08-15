// import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import Management from './components/ManagementDashboard/management';
import { ContactForm } from './components/Demo/Demo';
import Demo2 from './components/Demo/Demon2';
import MyForm from './components/Demo/Demo3';
// import ObservationForm from './components/ObservationForm/ObservationForm';
import MESSummary from './components/MESSummary/Waste';
import WasteDetails from './components/WasteDetails/WasteDetails';
import CustomizableTable from './components/ObservationForm/ObservationForm';
import Method from './components/Method/method';
import MasterTable from './components/MasterTable/MasterTable';
import Training from './components/Training/Training';
import LoginForm from './components/Login/Login';
import AddUserForm from './components/user/user';
import OperatorLogin from './components/OperatorLogin/OperatorLogin';
import OperatorDashboard from './components/OperatorDashbaord/OperatorDashbaord';
import QuestionsList from './components/Questions/Questions';
import EvaluationTable from './components/Evaluation form/evaluation';
import ProcessDojo from './components/ProcessDojo/ProcessDojo';
import DojoDetail from './components/ProcessDojo/components/DojoDetail/DojoDetail';
import Evaluation from './components/Evaluation form/EvaluationTable';
import LevelTrainingPage from './components/LevelWiseTraining/Components/LevelTrainingPage/LevelTrainingPage';
import LevelWiseTraining from './components/LevelWiseTraining/LevelWiseTraining';
import LessonDetailsPage from './components/LevelWiseTraining/Components/LessonDetailsPage/LessonDetailsPage';
import PersonnelObservanceSheet from './components/LevelWiseTraining/Components/PersonnelObservanceSheet/PersonnelObservanceSheet';
import EmployeeSkillTraining from './components/LevelWiseTraining/Components/EmployeeSkillTraining/EmployeeSkillTraining';
import Lv2 from './components/LevelWiseTraining/Components/Lv2/Lv2';
// import AssignmentTracker from './components/AssignmentTracker/AssignmentTracker';
import QRScannerPage from './components/AssignmentTracker/AssignmentTracker';
import Lv2Section from './components/LevelWiseTraining/Components/Lv2/components/Lv2Section/Lv2Section';
import Lv2Subhead from './components/LevelWiseTraining/Components/Lv2/components/Lv2Subhead/Lv2Subhead';
import Home from './components/Homepage/home';
import TenCycleTable from './components/TenCycle/TenCycle';
import Retraining from './components/Retraining/Retraining';
import SkillsMatrix from './components/Skillmatrix/SkillsMatrix';
import Level3 from './components/LevelWiseTraining/Components/Level3/Level3';
import Level1 from './components/LevelWiseTraining/Components/Level1/Level1';
import Level1Detailed from './components/LevelWiseTraining/Components/Level1/Level1Detailed/Level1Detailed';
import Level2Content from './components/LevelWiseTraining/Components/Lv2/components/Level2Content/Level2Content';
import Level2LessonDetails from './components/LevelWiseTraining/Components/Lv2/components/Level2LessonDetails/Level2LessonDetails';
import ArVrComponent from './components/ArVrComponent/ArVrComponent';
import AppNotification from './components/Notifications/notification';
import MasterTableSettings from './components/MasterTable/MastertableSettings/mastertableSettings';
import MachineAllocations from './components/MachineAllocation/MachineAllocations';
import Machines from './components/MachineAllocation/Machine';
import ApprovalList from './components/ApprovalList/aprrovallist';
import { Quiz } from './components/MCQ/Quiz';
import { questions } from './components/MCQ/questions';
import Level2OjtTable from './components/Level2OjtTable/Level2OjtTable';
import SearchBarWithQRScanner from './components/LevelWiseTraining/Components/ChromeSearchBar/ChromeSearchBar';
import Level3OjtTable from './components/Level3OjtTable/Level3OjtTable';
import Level3OjtQualityTable from './components/Level3OjtQualityTable/Level3OjtQualityTable';
import Level2OjtQualityTable from './components/Level2OjtQualityTable/Level2OjtQualityTable';
import Allocation from './components/Multi-Skilling Module/Allocation/allocation';
import Scheduling from './components/Multi-Skilling Module/Scheduling/scheduling';
import Level4 from './components/LevelWiseTraining/Components/Level4/Level4';
import Refreshment from './components/Refeshment/Refreshment/refreshment';
import ReScheduling from './components/Refeshment/RefreshmentScheduling/ReScheduling';
import BiometricTable from './components/Biometric/biometric';
import Report from './components/Report/report';
import ProtectedLayout from './components/Login/ProtectedLayout/ProtectedLayout';
import { AuthLayout } from './components/Login/AuthLayout/AuthLayout';
import Hanchou from './components/LevelWiseTraining/Components/Hanchou/hanchou';
import Shokuchou from './components/LevelWiseTraining/Components/Shokuchou/Shokuchou';
import EmployeeHistorySearch from './components/EmployeeHistorySearch/EmployeeHistorySearch';
import RemoteQuiz from './components/Evaluation Test/RemoteQuiz';
import QuestionForm from './components/Evaluation Test/QuestionForm';
import AssignEmployees from './components/Evaluation Test/AssignEmployees';
import QuizResults from './components/Evaluation Test/QuizResults';
// import InstructionsPage from './components/Evaluation Test/InstructionsPage';
import UnderDevelopment from './components/UnderDevelopment/UnderDevelopment';
import TestEnded from './components/Evaluation Test/TestEnded';



import MainLayout from './components/Layout/MainLayout';
import { useEffect } from 'react';
import DownloadFiles from './components/DownloadFiles/DownloadFiles';
import TermsAndConditions from './components/TermsAndConditions/TermsAndConditions';
import PrivacyPolicy from './components/PrivacyPolicy/PrivacyPolicy';
import PrivacyPolicyVersionControl from './components/PrivacyPolicyVersionControl/PrivacyPolicyVersionControl';
import ListBoard from './components/ListBoard/listboard';
import AttendanceSheet from './components/ListBoard/Attendance';
import TestSessionList from './components/ListBoard/TestSessionList';
import QuizInstructions from './components/ListBoard/QuizInstructions';
import Planning from './components/Planning/planning';
import Plan from './components/Planning/plan';
import TaskTime from './components/Method/Tasktime/tasktime';
// import Advance from './components/AdvanceManpower/advance';
import DevTool from './components/DevTool/devTool';
import Advanced from './components/AdvancedManPower/advanced';
// import Advance from './components/AdvancedManpower/advance';


function App() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <Provider store={store}>
      <Router>
        <div className="App">
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/" element={<LoginForm />} />
            </Route>
            <Route element={<ProtectedLayout />}>
              <Route element={<MainLayout />}>

                <Route path="/home" element={<Home />} />
                <Route path="/management" element={<Management />} />
                {/* <Route path="/advance" element={<Advance />} /> */}
                <Route path="/advance" element={<Advanced />} />
                <Route path="/skillmatrix" element={<SkillsMatrix />} />

                <Route path="/form" element={<ContactForm />} />
                <Route path="/demo" element={<Demo2 />} />
                <Route path="/demo1" element={<MyForm />} />
                <Route path="/ObservationForm" element={<CustomizableTable />} />
                <Route path="/MESSummary" element={<MESSummary />} />
                <Route path="/WasteDetails" element={<WasteDetails />} />
                <Route path="/methodsettings" element={<Method />} />
                <Route path="/MasterTable" element={<MasterTable />} />
                <Route path="/training" element={<Training />} />

                <Route path='/user' element={<AddUserForm />} />
                <Route path="/OperatorLogin" element={<OperatorLogin />} />
                <Route path="/OperatorDashboard" element={<OperatorDashboard />} />
                <Route path='/QuestionsList' element={<QuestionsList />} />
                <Route path='/EvaluationTable' element={<EvaluationTable />} />
                <Route path='/Evaluation' element={<Evaluation />} />
                <Route path='/ProcessDojo' element={<ProcessDojo />} />
                <Route path="/dojo/:name" element={<DojoDetail />} />

                <Route path="/level-training" element={<LevelWiseTraining />} />
                <Route path="/level-training/:level" element={<LevelTrainingPage />} />
                <Route path="/lesson-details/:id" element={<LessonDetailsPage />} />
                <Route path="/dojoTraining/" element={<DojoDetail />} />
                <Route path="/PersonnelObservanceSheet" element={<PersonnelObservanceSheet />} />
                <Route path="/EmployeeSkillTraining" element={<EmployeeSkillTraining />} />
                <Route path='/lvl2' element={<Lv2 />} />
                <Route path='/QRScannerPage' element={<QRScannerPage />} />
                <Route path="/lvl2/section/:sectionId" element={<Lv2Section />} />
                <Route path="/lvl2/section/:sectionId/subheading/:subheadingId" element={<Lv2Subhead />} />
                <Route path="/tencycle" element={<TenCycleTable />} />
                <Route path="/retrain" element={<Retraining />} />\
                <Route path="/Level2OjtTable" element={<Level2OjtTable />} />
                <Route path="/Level2OjtQualityTable" element={<Level2OjtQualityTable />} />

                <Route path="/Level3OjtTable" element={<Level3OjtTable />} />
                <Route path="/Level3OjtQualityTable" element={<Level3OjtQualityTable />} />

                <Route path='/Level3' element={<Level3 />} />
                <Route path='/Level4' element={<Level4 />} />
                <Route path='/Level1' element={<Level1 />} />
                <Route path='/Level1/:id' element={<Level1Detailed />} />
                <Route path='/lvl2' element={<Lv2 />} />
                <Route path="/lvl2/subtopics/:topicId" element={<Lv2Subhead />} />
                <Route path="/lvl2/units/:text/:id" element={<Level2Content />} />
                <Route path="/level2/:id" element={<Level2LessonDetails />} />
                <Route path='/Hanchou' element={<Hanchou />} />
                <Route path='/Shokuchou' element={<Shokuchou />} />
                <Route path="/EmployeeSkillTraining" element={<EmployeeSkillTraining />} />
                <Route path="/ArVrComponent" element={<ArVrComponent />} />
                <Route path="/dojoTraining" element={<DojoDetail />} />
                <Route path="/notification" element={<AppNotification />} />
                <Route path="/uploadMasterTable" element={<MasterTableSettings />} />
                <Route path='/SearchBar' element={<SearchBarWithQRScanner />} />

                <Route path="/machines" element={<Machines />} />
                <Route path="/machine-allocations" element={<MachineAllocations />} />
                <Route path="/approvallist" element={<ApprovalList />} />
                <Route path="/quiz" element={<Quiz questions={questions} />} />

                <Route path="/allocation" element={<Allocation />} />
                <Route path="/scheduling" element={<Scheduling />} />
                <Route path="/refreshment" element={<Refreshment />} />
                <Route path="/rescheduling" element={<ReScheduling />} />

                <Route path="/biometric" element={<BiometricTable />} />
                <Route path="/report" element={<Report />} />
                <Route path="/EmployeeHistorySearch" element={<EmployeeHistorySearch />} />
                <Route path="/listboard" element={<ListBoard />} />
                <Route path="/attendance" element={<AttendanceSheet />} />

                <Route path="/remote" element={<RemoteQuiz />} />
                <Route path="/add-question" element={<QuestionForm />} />
                <Route path="/assign-remote" element={<AssignEmployees />} />
                <Route path="/quiz-results" element={<QuizResults />} />
                {/* <Route path="/quiz-instructions" element={<InstructionsPage />} /> */}
                <Route path='/UnderDevelopment' element={<UnderDevelopment />} />
                <Route path="/test-ended" element={<TestEnded />} />
                <Route path="/DownloadFiles" element={<DownloadFiles />} />
                <Route path='/TermsAndConditions' element={<TermsAndConditions />} />
                <Route path='/PrivacyPolicy' element={<PrivacyPolicy />} />
                <Route path='/VersionControl' element={<PrivacyPolicyVersionControl />} />

                <Route path="/test-sessions" element={<TestSessionList />} />
                <Route path="/quiz-instructions" element={<QuizInstructions />} />
                <Route path="/planning" element={<Planning />} />
                <Route path="/plan" element={<Plan />} />
                <Route path="/task" element={<TaskTime />} />

                <Route path="/devtool" element={<DevTool />} />
              </Route>
            </Route>

            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </div>
      </Router>
    </Provider>
  );
}

export default App;  
