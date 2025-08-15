export interface SkillMatrixConfig {
  id: string;
  name: string;
  columns: string[];
  commonColumns: string[];
}

export const skillMatrixConfigs: SkillMatrixConfig[] = [
  {
    id: "cnc-valve",
    name: "CNC Valve Comp Grinding",
    columns: [
      "Rough grinding",
      "Finish Grinding",
      "Washing LV-02",
      "Final inspection",
      "Packaging"
    ],
    commonColumns: ["Employee Name", "Employee Code", "Date of Joining"]
  },
  {
    id: "fuel-pipe",
    name: "Fuel Pipe Assy",
    columns: [
      "Ring Backup",
      "Cap Insert Process",
      "Child Part Assy",
      "Inj Pipe Comp inspection",
      "Inj inserting",
      "Stay assy",
      "Leak test",
      "Gabari inspection",
      "Final inspection"
    ],
    commonColumns: ["Employee Name", "Employee Code", "Date of Joining"]
  },
  {
    id: "inj-assy",
    name: "INJ Assy",
    columns: [
      "Injector Sub Assy",
      "Visual inspection"
    ],
    commonColumns: ["Employee Name", "Employee Code", "Date of Joining"]
  },
  {
    id: "pi",
    name: "PI",
    columns: [
      "5's & line patrolling",
      "Basic measuring instrument",
      "Contamination verification",
      "UTM machine",
      "Cutting machine",
      "Polisher machine",
      "Roundcom",
      "Surfcom",
      "Contour",
      "Profile projector",
      "VMM",
      "Rejection analysis"
    ],
    commonColumns: ["Employee Name", "Employee Code", "Date of Joining"]
  },
  {
    id: "comp-section",
    name: "Comp Section",
    columns: [
      "Washing machine",
      "Terminal pressfit",
      "Wire winding",
      "Caulking machine",
      "Electrodeposition",
      "Boss cut",
      "Resistance",
      "Final inspection",
      "INJ Comp C (Operation)",
      "INJ Comp C (Final inspection)",
      "INJ Comp B (Operation)",
      "INJ Comp B (Terminal height check)",
      "INJ Comp B (Final inspection)",
      "INJ Comp A (Operation)",
      "INJ Comp A (Final inspection)",
      "INJ Assy",
      "INJ Assy Final"
    ],
    commonColumns: ["Employee Name", "Employee Code", "Date of Joining"]
  }
];

export const commonEndColumns = ["No of Skill Status", "Remarks"];