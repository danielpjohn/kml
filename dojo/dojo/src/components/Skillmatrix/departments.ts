// departments.ts
export interface Department {
  name: string;
  columns: string[];
  minSkillRequired: number[];
  processCriticality: string[];
}

export const departments: Department[] = [
  {
    name: "CNC Valve Comp Grinding",
    columns: [
      "Rough grinding",
      "Finish Grinding",
      "Washing LV-02",
      "Final inspection",
      "Packaging"
    ],
    minSkillRequired: [3, 3, 3, 3, 3],
    processCriticality: ["High", "High", "Medium", "High", "Medium"]
  },
  {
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
    minSkillRequired: [3, 3, 3, 3, 3, 3, 3, 3, 3],
    processCriticality: ["High", "High", "Medium", "High", "High", "Medium", "High", "High", "High"]
  },
  {
    name: "Injector Sub Assy",
    columns: [
      "Injector Sub Assy",
      "Visual inspection"
    ],
    minSkillRequired: [3, 3],
    processCriticality: ["High", "High"]
  },
  {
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
    minSkillRequired: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 ],
    processCriticality: ["Medium", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High"]
  },
  {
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
    minSkillRequired: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 ],
    processCriticality: ["Medium", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High", "High"]
  }
];