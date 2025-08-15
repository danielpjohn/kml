


import ExcelUploadComponent from "./ExcelUploadComponent/ExcelUploadComponent";
import OperatorSkillForm from "./OperatorSkillForm/OperatorSkillForm";
import StationForm from "./StationForm/StationForm";


const SkillMatrixForm = () => {
  return (
    <>
    <h1 className="text-3xl font-bold mb-8 text-center">Skill Matrix Settings </h1>
      <ExcelUploadComponent />
      <StationForm />
    
      <OperatorSkillForm />
    </>
  );
};

export default SkillMatrixForm;