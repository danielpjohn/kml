import axios from "axios";
import { useState, useEffect } from "react";
import Nav from "../HomeNav/nav";

interface Employee {
    id: number;
    pay_code: string;
    card_no: string;
    sex: string;
    birth_date: string;
    name: string;
    guardian_name: string;
    department: string;
    section: string;
    desig_category: string | null;
    joining_date: string;
    auth_shift: string;
    shift_type: string;
    shift_pattern: string;
    first_weekly_off: string;
    second_weekly_off: string | null;
    second_weekly_off_fh: string | null;
    ot_allowed_rate: boolean;
    round_the_clock: boolean;
}

interface Operator {
    id: number;
    name: string;
    card_no: string;
}

const MasterTable = () => {
    const [selectedDepartment, setSelectedDepartment] = useState("All Departments");
    const [selectedSection, setSelectedSection] = useState("All Sections");
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [operators, setOperators] = useState<Operator[]>([]);
    const [isMobile, setIsMobile] = useState(false);

    // Check screen size on mount and resize
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    // Fetch employees data from API
    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await axios.get('http://127.0.0.1:8000/employees/');
                setEmployees(response.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching employees:', err);
                setError("Failed to load employee data");
                setLoading(false);
            }
        };

        fetchEmployees();
    }, []);

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/employees/')
            .then(res => {
                setOperators(res.data);
            })
            .catch(err => console.error('Error fetching operators:', err));
    }, []);

    const handleDepartmentChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedDepartment(event.target.value);
        setSelectedSection("All Sections");
    };

    const handleSectionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedSection(event.target.value);
    };

    // Extract unique department names from actual API data
    const departmentOptions = ["All Departments", ...Array.from(new Set(employees
        .map((emp) => emp.department)
        .filter(dept => dept && dept.trim() !== '')))];

    // Extract unique section names based on selected department
    const sectionOptions = ["All Sections", ...Array.from(new Set(employees
        .filter(emp => selectedDepartment === "All Departments" || emp.department === selectedDepartment)
        .map((emp) => emp.section)
        .filter(section => section && section.trim() !== '')))];

    // Filter employees based on selections
    const filteredEmployees = employees.filter(emp =>
        (selectedDepartment === "All Departments" || emp.department === selectedDepartment) &&
        (selectedSection === "All Sections" || emp.section === selectedSection)
    );

    // Simplified mobile view data
    const mobileColumns = [
        { key: 'pay_code', header: 'Pay Code' },
        { key: 'name', header: 'Name' },
        { key: 'department', header: 'Dept' },
        { key: 'section', header: 'Section' },
        { key: 'shift_type', header: 'Shift' }
    ];

    if (loading) return <div className="p-4">Loading employee data...</div>;
    if (error) return <div className="p-4 text-red-500">{error}</div>;

    return (
        <><Nav /><div className="p-2 md:p-4">
            <h1 className="text-xl md:text-3xl font-bold mb-3 md:mb-4 text-center">Employee Master</h1>

            {/* Filters */}
            <div className="flex flex-col md:flex-row justify-between gap-2 mb-3 md:mb-4">
                <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                    <select
                        value={selectedDepartment}
                        onChange={handleDepartmentChange}
                        className="p-2 rounded-lg border border-gray-300 bg-white text-xs md:text-sm w-full md:w-48 outline-none shadow-sm hover:border-gray-400 focus:border-blue-500 focus:ring focus:ring-blue-200"
                    >
                        {departmentOptions.map((dept) => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    <select
                        value={selectedSection}
                        onChange={handleSectionChange}
                        className="p-2 rounded-lg border border-gray-300 bg-white text-xs md:text-sm w-full md:w-48 outline-none shadow-sm hover:border-gray-400 focus:border-blue-500 focus:ring focus:ring-blue-200"
                    >
                        {sectionOptions.map((section) => (
                            <option key={section} value={section}>{section}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Responsive Table */}
            <div className="mt-2 md:mt-4 w-full rounded-lg overflow-hidden shadow-sm md:shadow-lg">
                {isMobile ? (
                    // Mobile view - simplified table
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse font-sans">
                            <thead>
                                <tr className="bg-gradient-to-br from-gray-800 to-gray-900 text-white">
                                    {mobileColumns.map(col => (
                                        <th key={col.key} className="p-2 text-center text-xs font-bold border-r border-gray-600 last:border-r-0">
                                            {col.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.map((emp) => (
                                    <tr
                                        key={`employee-mobile-${emp.pay_code}-${emp.card_no}`}
                                        className="hover:bg-gray-50 even:bg-amber-50 border-b border-gray-200 last:border-b-0"
                                    >
                                        {mobileColumns.map(col => (
                                            <td key={`${emp.pay_code}-${col.key}`} className="border-r border-gray-200 p-2 text-center text-xs last:border-r-0">
                                                {col.key === 'pay_code' && emp.pay_code}
                                                {col.key === 'name' && emp.name}
                                                {col.key === 'department' && emp.department}
                                                {col.key === 'section' && emp.section}
                                                {col.key === 'shift_type' && emp.shift_type}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    // Desktop/Tablet view - full table
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse font-sans">
                            <thead>
                                <tr className="bg-gradient-to-br from-gray-800 to-gray-900 text-white">
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Pay Code</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Card No</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Name</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Gender</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Birth Date</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Guardian</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Department</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Section</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Designation</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Join Date</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Auth Shift</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Shift Type</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">Shift Pattern</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">1st Weekly Off</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">2nd Weekly Off</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">2nd Weekly Off FH</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold border-r border-gray-600 last:border-r-0">OT Allowed</th>
                                    <th className="p-2 text-center text-xs md:text-sm font-bold">Round Clock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.map((emp) => (
                                    <tr
                                        key={`employee-${emp.pay_code}-${emp.card_no}`}
                                        className="hover:bg-gray-50 even:bg-amber-50 border-b border-gray-200 last:border-b-0"
                                    >
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.pay_code}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.card_no}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.name}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.sex}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">
                                            {new Date(emp.birth_date).toLocaleDateString()}
                                        </td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.guardian_name}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.department}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.section}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.desig_category || '-'}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">
                                            {new Date(emp.joining_date).toLocaleDateString()}
                                        </td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.auth_shift}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.shift_type}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.shift_pattern}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.first_weekly_off}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.second_weekly_off || '-'}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">{emp.second_weekly_off_fh || '-'}</td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">
                                            {emp.ot_allowed_rate ? 'Yes' : 'No'}
                                        </td>
                                        <td className="border-r border-gray-200 p-2 text-center text-xs md:text-sm last:border-r-0">
                                            {emp.round_the_clock ? 'Yes' : 'No'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div></>
    );
};

export default MasterTable;