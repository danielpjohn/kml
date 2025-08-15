import React, { useState, ChangeEvent } from 'react';

const EmployeeSkillTraining = () => {
  // Array of days for confirmation period
  const days = [15, 16, 17, 18, 19, 20, 21];

  // Interface for form data
  interface FormData {
    employeeName: string;
    employeeCode: string;
    doj: string;
    trainerName: string;
    processName: string;
    lineName: string;
  }

  // State for form data
  const [formData, setFormData] = useState<FormData>({
    employeeName: '',
    employeeCode: '',
    doj: '',
    trainerName: '',
    processName: '',
    lineName: ''
  });

  // Interface for assessment item
  interface AssessmentItem {
    id: number;
    description: string;
    details: string;
    standard: string;
  }

  // Assessment items with descriptions
const assessmentItems: AssessmentItem[] = [
  {
    id: 18,
    description: "Does operator aware about the safety precautions.?",
    details: "Like: About emergency switch uses, Safety sensors purpose, Two hand operating, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 19,
    description: "Does operator know the machine startup process.?",
    details: "Like: M/c ON/OFF procedure, Pressure gauge reading awareness, Other equipment condition confirmation awareness, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 20,
    description: "Does operator know about the masters/ Poka-yoke & their checking method.?",
    details: "Like: Storage Location of masters, Masters confirmation method, Poka-yoke verification (If applicable), etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 21,
    description: "Does operator follow the standard procedure.?",
    details: "Like: Follow the pick & place locations, Operations sequences, Loading & unloading as per decided rules, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 22,
    description: "Does operator aware about the process critical points.?",
    details: "Like: awareness of critical quality parameters, Data & dimension check sheet filling method, Defect matrix, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 23,
    description: "Does operator know the abnormality handling rules.?",
    details: "Like: Product and equipment abnormal handling flow & rule, “Stop→Call→Wait” procedure, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 24,
    description: "Does operator know the FIFO management system and Drop part management system.?",
    details: "Like: First IN first OUT flow system, Handling of drop parts which founds at m/c or floor, etc.",
    standard: "Defined procedures & Verbal Viva"
  },
  {
    id: 25,
    description: "Does operator producing the good quality products.?",
    details: "[Due to operator mistake]",
    standard: "Zero defects in produced Qty."
  },
  {
    id: 26,
    description: "Does operator achieving the standard cycle time of Operation.?",
    details: "",
    standard: "…………Sec."
  }
];


  // Handle input changes
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className=" mx-auto bg-white text-sm p-4">
      {/* First table - Header and Employee Info */}
      <div className="w-full">
        <table className="table-fixed border-collapse border border-black w-full text-center text-sm">
          <tbody>
            {/* Row 1 */}
            <tr>
              <td colSpan={9} rowSpan={2} className="border border-black">EMPLOYEE SKILL TRAINING & MONITORING [LEVEL-3]
                [ON THE JOB TRAINING & EFFECTIVENESS CONFIRMATION]</td>
              <td rowSpan={1} className="border border-black">Document No</td>
              <td colSpan={2} rowSpan={1} className="border border-black"></td>
            </tr>

            {/* Row 2 */}
            <tr>
              <td className="border border-black">Rev. No / Date</td>
              <td colSpan={2} className="border border-black"></td>
            </tr>

            {/* Row 3 */}
            <tr>
              <td className="border border-black">Employee Name :</td>
              <td colSpan={2} className="border border-black"></td>

              <td className="border border-black">Emp. Code :</td>
              <td colSpan={2} className="border border-black"></td>
              <td className="border border-black">DOJ: </td>
              <td colSpan={2} className="border border-black"></td>
              <td className="border border-black">Effective Date</td>
              <td colSpan={2} className="border border-black"></td>
            </tr>

            {/* Row 4 */}
            <tr>
              <td className="border border-black">Trainer Name :</td>
              <td colSpan={2} className="border border-black"></td>

              <td className="border border-black">Process Name :</td>
              <td colSpan={2} className="border border-black"></td>
              <td className="border border-black">Line Name/N0.</td>
              <td colSpan={2} className="border border-black"></td>
              <td className="border border-black">Retention Period</td>
              <td colSpan={2} className="border border-black"></td>
            </tr>
          </tbody>
        </table>

      </div>

      {/* Second table - Confirmation Table */}
      <div className="w-full ">
        <table className="w-full border border-gray-400 border-collapse table-fixed">
          <thead>
            {/* Confirmation Period Header */}
            <tr className="bg-gray-100">
              <th className="border border-gray-400 px-2 py-2 text-center w-12" rowSpan={2}>S.No</th>
              <th className="border border-gray-400 px-2 py-2 text-center" rowSpan={2}>Activity Check Contents</th>
              <th className="border border-gray-400 px-2 py-2 text-center w-32" rowSpan={2}>
                Observance Standard/Method
              </th>
              <th colSpan={days.length} className="border border-gray-400 px-2 py-2 text-center">
                CONFIRMATION PERIOD
              </th>
              <th className="border border-gray-400 px-2 py-2 text-center w-28" rowSpan={2}>
                Remarks [Any observation]
              </th>
            </tr>

            {/* Days row */}
            <tr>

              {days.map(day => (
                <th key={day} className="border border-gray-400 px-1 py-1 text-center w-16 bg-gray-50">
                  Day {day}<br />
                  Result [O/Δ]
                </th>
              ))}

            </tr>
          </thead>

          <tbody>
            {/* Assessment Items */}
            {assessmentItems.map((item) => (
              <tr key={item.id}>
                <td className="border border-gray-400 px-2 py-1 text-center align-top">{item.id}</td>
                <td className="border border-gray-400 px-2 py-1 align-top">
                  {item.description}
                  <br />
                  <span className="font-semibold">Like:</span> {item.details}
                </td>
                <td className="border border-gray-400 px-2 py-1 text-center align-middle">{item.standard}</td>
                {days.map((day, idx) => (
                  <td key={`${item.id}-${day}`} className="border border-gray-400 p-0 text-center">
                    <select className="w-full h-10 focus:outline-none focus:ring focus:border-blue-300 bg-white">
                      <option value=""></option>
                      <option value="O">O</option>
                      <option value="Δ">Δ</option>
                    </select>
                  </td>
                ))}
                <td className="border border-gray-400 p-0">
                  <input
                    type="text"
                    className="w-full h-10 p-1 focus:outline-none focus:ring focus:border-blue-300"
                  />
                </td>
              </tr>
            ))}

            {/* Empty rows for additional items */}
           {[...Array(3)].map((_, idx) => (
  <tr key={`empty-row-${idx}`}>
    {idx === 0 && (
      <td
        className="border border-gray-400 px-2 py-4"
        colSpan={2}
        rowSpan={3}
      >※ Important Points :
・Consider for the mass production if operator performed the satisfactory performance continue.
・Operating Cycle time confirmation to consider for manual process only. [Rest processes to be judge by loading & unloading CT]</td>
    )}
    <td className="border border-gray-400"></td>
    {days.map((day, dayIdx) => (
      <td key={`empty-cell-${idx}-${dayIdx}`} className="border border-gray-400"></td>
    ))}
    <td className="border border-gray-400"></td>
  </tr>
))}
<tr>
  <td className='h-10' colSpan={11}>Ø If observe the any improvement point, then plan for the Re-Training of operator on required topics.</td>
</tr>
<td colSpan={11} className="border border-black px-2 py-1 text-sm">
  <div className="flex justify-between">
    <span><strong>Result & Judgement criteria:</strong></span>
    <span>[O] - Satisfactory (If all related contents are clear)</span>
    <span>[△] - Need to Retrained (If related contents are not clear)</span>
  </div>
</td>
<tr>
  <td colSpan={11} className="border border-black px-2 py-1 text-sm">
  <div className="flex justify-between items-center">
    <label>
      Prepared By
      <input type="text" className="border-none  outline-none ml-1" />
    </label>
    <label>
      Checked By
      <input type="text" className="border-none  outline-none ml-1" />
    </label>
    <label>
      Approved By
      <input type="text" className="border-none  outline-none ml-1" />
    </label>
  </div>
</td>

</tr>

          </tbody>
        </table>
      </div>

      {/* Third table - Footer */}
      {/* <div className="w-full mt-4">
        <table className="w-full border border-gray-400 border-collapse table-fixed">
          <tbody>
            <tr>
              <td className="border border-gray-400 px-4 py-4">
                <div className="flex justify-between">
                  <div>
                    <div className="mb-12">Trainer Sign & Date:</div>
                  </div>
                  <div>
                    <div className="mb-12">Unit Head / Department Head Sign & Date:</div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-semibold">Note:</div>
                  <div>O: Operator can perform the task completely as per defined standard.</div>
                  <div>Δ: Operator needs improvement / more practice required.</div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div> */}
    </div>
  );
};

export default EmployeeSkillTraining;