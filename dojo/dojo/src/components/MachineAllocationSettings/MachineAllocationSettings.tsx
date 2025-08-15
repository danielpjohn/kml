import React from "react";
import AddMachineForm from "./Components/AddMachineForm/AddMachineForm";


const MachineAllocationSettings: React.FC = () => {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Machine Allocation Settings</h1>
      
      {/* Add machine form */}
      <AddMachineForm />

      {/* You can add other settings or sections here */}
    </div>
  );
};

export default MachineAllocationSettings;