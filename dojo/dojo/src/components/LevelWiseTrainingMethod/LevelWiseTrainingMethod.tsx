import React from "react";

import LineForm from "./Components/LineForm/LineForm";
import LevelForm from "./Components/LevelForm/LevelForm";
import SkillTrainingForm from "./Components/SkillTrainingForm/SkillTrainingForm";
import DayForm from "./Components/DayForm/DayForm";
import SubTopicForm from "./Components/SubTopicForm/SubTopicForm";
import SubTopicContentForm from "./Components/SubTopicContentForm/SubTopicContentForm";
// import EmployeeAssignmentForm from "../Method/EmployeeAssignmentForm/EmployeeAssignmentForm";

const LevelWiseTrainingMethod: React.FC = () => {
  return (
    <div className="p-6  mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">LevelWise Training Method</h1>
     
      <LineForm />
      <LevelForm />
      <SkillTrainingForm />
      <DayForm />
      <SubTopicForm />
      <SubTopicContentForm />
   
    </div>
  );
};

export default LevelWiseTrainingMethod;