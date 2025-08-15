import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, ScanLine, X } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import Nav from '../../../HomeNav/nav';

// Type definitions
interface Employee {
  pay_code: string;
  card_no: string;
  sex: 'M' | 'F';
  birth_date: string;
  name: string;
  guardian_name: string;
  department: string;
  section: string;
  desig_category?: string;
  joining_date: string;
  auth_shift: string;
  shift_type: string;
  shift_pattern: string;
  first_weekly_off: string;
  second_weekly_off?: string;
  second_weekly_off_fh?: string;
  ot_allowed_rate: boolean;
  round_the_clock: boolean;
}

interface LocationState {
  lineId?: string;
  lineName?: string;
  prevpage?: string;
}

interface ApiResponse {
  results?: Employee[];
  data?: Employee[];
}



const SearchBarWithQRScanner = () => {
  const location = useLocation();
  const { lineId, lineName, prevpage } = (location.state as LocationState) || {};

  console.log('Received state:', { lineId, lineName, prevpage });

  const [query, setQuery] = useState<string>('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const scannerRef = useRef<HTMLDivElement>(null);
  const qrCodeScannerRef = useRef<Html5Qrcode | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Fetch employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const response = await fetch('http://127.0.0.1:8000/employees/'); // Adjust API endpoint as needed
        if (response.ok) {
          const data: ApiResponse = await response.json();
          console.log(data)
          const employeeData = data.results || data.data || (Array.isArray(data) ? data : []);
          setEmployees(employeeData as Employee[]);
        } else {
          console.error('Failed to fetch employees');
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // Filter employees based on query - real-time like YouTube
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (query.trim() && employees.length > 0) {
        const filtered = employees.filter(employee =>
          employee.name.toLowerCase().includes(query.toLowerCase()) ||
          employee.pay_code.toLowerCase().includes(query.toLowerCase()) ||
          employee.card_no.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredEmployees(filtered.slice(0, 10)); // Limit to 10 suggestions like YouTube
        setShowSuggestions(true);
      } else {
        setFilteredEmployees([]);
        setShowSuggestions(false);
      }
    }, 150); // Small debounce for smooth typing

    return () => clearTimeout(debounceTimer);
  }, [query, employees]);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTargetPage = () => {
    switch (prevpage) {
      case 'lvl2':
        return '/Level2OjtTable';
      case 'QualityLevel2':
        return '/Level2OjtQualityTable';
      case 'Level3':
        return '/Level3OjtTable';
      case 'QualityLevel3':
        return '/Level3OjtQualityTable';
      default:
        return '/level1ojttable';
    }
  };

  const handleNavigation = (employee: Employee) => {
    const targetPage = getTargetPage();

    console.log('Navigating to:', targetPage, 'with employee:', employee);

    navigate(targetPage, {
      state: {
        operatorId: employee.pay_code || employee.card_no, // Use pay_code or card_no as operator ID
        employeeName: employee.name,
        employeeData: employee, // Pass full employee data if needed
        lineId,
        lineName,
        prevpage
      }
    });
  };

  const handleSearch = () => {
    if (selectedEmployee) {
      handleNavigation(selectedEmployee);
    } else if (query.trim() && filteredEmployees.length > 0) {
      // If no specific employee selected, use the first match
      handleNavigation(filteredEmployees[0]);
    }
  };

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setQuery(employee.name);
    setShowSuggestions(false);
    // Navigate immediately when employee is selected from dropdown
    setTimeout(() => {
      handleNavigation(employee);
    }, 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedEmployee(null);

    // If input is cleared, hide suggestions
    if (!value.trim()) {
      setShowSuggestions(false);
      setFilteredEmployees([]);
    }
  };

  const handleInputFocus = () => {
    // Show suggestions on focus if there's a query and results
    if (query.trim() && filteredEmployees.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSelectedEmployee(null);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const startScanner = async () => {
    if (!scannerRef.current) return;

    const scannerId = scannerRef.current.id;
    const html5QrCode = new Html5Qrcode(scannerId);
    qrCodeScannerRef.current = html5QrCode;

    try {
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        (decodedText: string) => {
          stopScanner();
          // Try to find employee by scanned code (could be pay_code or card_no)
          const employee = employees.find(emp =>
            emp.pay_code === decodedText || emp.card_no === decodedText
          );

          if (employee) {
            handleNavigation(employee);
          } else {
            // If no employee found, create a mock employee object with the scanned ID
            const mockEmployee: Employee = {
              pay_code: decodedText,
              card_no: decodedText,
              name: 'Unknown Employee',
              sex: 'M',
              birth_date: '',
              guardian_name: '',
              department: '',
              section: '',
              joining_date: '',
              auth_shift: '',
              shift_type: '',
              shift_pattern: '',
              first_weekly_off: '',
              ot_allowed_rate: false,
              round_the_clock: false
            };
            handleNavigation(mockEmployee);
          }
        },
        (error: string) => {
          console.warn('QR scan error:', error);
        }
      );
    } catch (err) {
      console.error('Scanner error:', err);
    }
  };

  const stopScanner = () => {
    const scanner = qrCodeScannerRef.current;
    if (scanner) {
      scanner.stop().then(() => {
        scanner.clear();
        qrCodeScannerRef.current = null;
        setShowScanner(false);
      }).catch((error) => {
        console.error('Error stopping scanner:', error);
        qrCodeScannerRef.current = null;
        setShowScanner(false);
      });
    } else {
      setShowScanner(false);
    }
  };

  useEffect(() => {
    if (showScanner) {
      startScanner();
    }

    return () => {
      if (qrCodeScannerRef.current) {
        qrCodeScannerRef.current.stop().then(() => {
          qrCodeScannerRef.current?.clear();
          qrCodeScannerRef.current = null;
        }).catch((error) => {
          console.error('Error cleaning up scanner:', error);
          qrCodeScannerRef.current = null;
        });
      }
    };
  }, [showScanner]);

  return (
    <>
      <Nav />
      <div className="flex flex-col justify-center items-center h-screen bg-white relative">
        <h1 className="text-3xl font-bold text-[#1c2a4d] mb-6">{lineName} OJT Sheet</h1>

        <div className="relative w-[600px]">
         <div className="flex items-center bg-white px-4 py-3 rounded-[15px] shadow-md border transition-all duration-200">

            <Search
              className="text-gray-500 mr-3 cursor-pointer hover:text-blue-500 transition-colors"
              size={20}
              onClick={handleSearch}
            />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by employee name, pay code, or card number"
              className="flex-1 outline-none bg-transparent text-gray-800 text-base"
              value={query}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
              autoComplete="off"
            />
            {query && (
              <button
                onClick={clearSearch}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors mr-2"
              >
                <X size={16} />
              </button>
            )}
            <div className="border-l border-gray-300 pl-3 ml-2">
              <button
                onClick={() => setShowScanner(true)}
                className="p-2 text-gray-500 hover:text-blue-500 transition-colors"
                title="Scan QR Code"
              >
                <ScanLine size={20} />
              </button>
            </div>
          </div>

          {/* YouTube-style Suggestions Dropdown */}
          {showSuggestions && (
            <div
              ref={suggestionsRef}
              className="absolute left-0 right-0 mt-[5px] bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto z-40"
            >
              {loading ? (
                <div className="p-4 text-center text-gray-500 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                  Loading employees...
                </div>
              ) : filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee, index) => (
                  <div
                    key={employee.pay_code}
                    className="flex items-center p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 group"
                    onClick={() => handleEmployeeSelect(employee)}
                  >
                    <Search className="text-gray-400 mr-3 flex-shrink-0" size={16} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {employee.name}
                      </div>
                      <div className="text-sm text-gray-600 truncate">
                        {employee.pay_code} • {employee.card_no} • {employee.department}
                      </div>
                    </div>
                  </div>
                ))
              ) : query.trim() ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="text-sm">No employees found for "{query}"</div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* QR Scanner Modal */}
        {showScanner && (
          <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-75 flex justify-center items-center z-50">
            <div className="bg-white p-4 rounded-lg shadow-lg relative">
              <button
                onClick={stopScanner}
                className="absolute top-1 right-2 text-red-600 font-bold text-lg"
              >
                ✕
              </button>
              <div id="qr-reader" ref={scannerRef} className="w-[300px] h-[300px]" />
              <p className="text-center mt-2 text-sm text-gray-600">Scan a QR code</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SearchBarWithQRScanner;