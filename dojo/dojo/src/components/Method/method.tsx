import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "./method.module.css";
import DigitalSettings from "../DigitalDashboard/Settings/digitalsettings";
import LevelWiseTrainingMethod from "../LevelWiseTrainingMethod/LevelWiseTrainingMethod";
import SkillMatrixForm from "./skillsettings/skillsettings";
import QuestionForm from "../Evaluation Test/QuestionForm";
import AddUserForm from "../user/user";
import GeneralSettingsMethod from "./GeneralSettings/GeneralSettings";
import AdvancedSettings from "./AdvancedManpower/advancedSettings";
import MasterTableSettings from "../MasterTable/MastertableSettings/mastertableSettings";
import BiometricTable from "../Biometric/biometric";
import TaskTime from "./Tasktime/tasktime";


interface TabData {
    name: string;
    path: string;
    state?: any;
    component: React.ReactNode;
}

const Method: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const tabs: TabData[] = [
        {
            name: "Digital Dashboard Settings",
            path: "/methodsettings",
            state: { tab: "digitalDashboard" },
            component: (<DigitalSettings />)
        },
        {
            name: "Advance Manpower Dashboard Settings",
            path: "/methodsettings",
            state: { tab: "advanceManpower" },
            component: <AdvancedSettings />
        },
        {
            name: "General Settings",
            path: "/methodsettings",
            state: { tab: "generalSettings" },
            component: <GeneralSettingsMethod />
        },
        {
            name: "Master Table Settings",
            path: "/methodsettings",
            state: { tab: "masterTableSettings" },
            component: <MasterTableSettings />
        },

        {
            name: "Biometric Table",
            path: "/methodsettings",
            state: { tab: "biometricTable" },
            component: <BiometricTable />
        },
        {
            name: "Skill Matrix Settings",
            path: "/methodsettings",
            state: { tab: "skillMatrix" },
            component: <SkillMatrixForm />
        },
        {
            name: "Level Wise Training",
            path: "/methodsettings",
            state: { tab: "levelWiseTraining" },
            component: <LevelWiseTrainingMethod />
        },
        {
            name: "Quiz Questions",
            path: "/methodsettings",
            state: { tab: "quizQuestion" },
            component: <QuestionForm />
        },
        {
            name: "New User",
            path: "/methodsettings",
            state: { tab: "newUser" },
            component: <AddUserForm />
        },
        {
            name: "Task Time Upload",
            path: "/methodsettings",
            state: { tab: "taskTimeUpload" },
            component: <TaskTime />
        },

    ];

    // Determine which tab is active based on location state
    const getInitialActiveTab = (): string => {
        if (location.state && location.state.tab) {
            const tabMap: { [key: string]: string } = {
                digitalDashboard: "Digital Dashboard Settings",
                advanceManpower: "Advance Manpower Dashboard Settings",
                skillMatrix: "Skill Matrix Settings",
                master: "Master Settings",
                machineAllocation: "Machine Allocation Settings",
                employee: "Employee Settings",
                levelWiseTraining: "Level Wise Training",
                presentationUpload: "PresentationUpload",
                newUser: 'New User',
                quizQuestion: 'Quiz Questions',
                generalSettings: 'General Settings',
                masterTableSettings: 'Master Table Settings',
                biometricTable: 'Biometric Table',
                taskTimeUpload: 'Task Time Upload', 
            };

            return tabMap[location.state.tab] || "Digital Dashboard Settings";
        }
        return "Digital Dashboard Settings";
    };
    // State for the active tab
    const [activeTab, setActiveTab] = useState<string>(getInitialActiveTab());
    // Update active tab when location changes
    useEffect(() => {
        setActiveTab(getInitialActiveTab());
    }, [location.state]);
    // Handle tab click - update state and URL without redirecting to a new page
    const handleTabClick = (tab: TabData) => {
        setActiveTab(tab.name);
        // Use replace to avoid building up history entries
        navigate(tab.path, {
            state: tab.state,
            replace: true
        });
    };
    // Find the current active tab data
    const activeTabData = tabs.find(tab => tab.name === activeTab);

    return (
        <div className={styles.methodContainer}>
            <div className={styles.tabsContainer}>
                {tabs.map((tab) => (
                    <button
                        key={tab.name}
                        className={`${styles.tabButton} ${activeTab === tab.name ? styles.activeTab : ''}`}
                        onClick={() => handleTabClick(tab)}
                    >
                        {tab.name}
                    </button>
                ))}
            </div>

            <div className={styles.tabContent}>
                {activeTabData?.component}
            </div>
        </div>
    );
};

export default Method;