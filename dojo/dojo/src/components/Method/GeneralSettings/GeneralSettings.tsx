import React from "react";
import HQForm from "../../LevelWiseTrainingMethod/Components/HQForm/HQForm";
import FactoryForm from "../../LevelWiseTrainingMethod/Components/FactoryForm/FactoryForm";
import DepartmentForm from "../../LevelWiseTrainingMethod/Components/DepartmentForm/DepartmentForm";
import CompanyLogoUpload from "../CompanyLogoUpload/CompanyLogoUpload";

// import EmployeeAssignmentForm from "../Method/EmployeeAssignmentForm/EmployeeAssignmentForm";

const GeneralSettingsMethod: React.FC = () => {
    return (
        <div className="p-6  mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-center">General Settings </h1>
            <CompanyLogoUpload />
            <HQForm />

            <FactoryForm />
            <DepartmentForm />


        </div>
    );
};

export default GeneralSettingsMethod;