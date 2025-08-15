import { useState, useRef, useEffect } from 'react';
import { User, Monitor, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';

interface Employee {
  id: number;
  code: string;
  timestamp: string;
  remote?: string;
}

const QRScannerPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [message, setMessage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');
  const [inputType, setInputType] = useState<'employee' | 'remote'>();
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('manual');
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Refs for QR scanning
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Handle form submission
  const handleSubmit = () => {
    if (!inputValue.trim()) {
      setMessage('Please enter a valid ID');
      return;
    }

    setIsProcessing(true);
    setMessage('Processing...');

    if (inputType === 'employee') {
      addEmployee(inputValue);
    } else if (inputType === 'remote') {
      assignRemote(inputValue);
    }

    setInputValue('');
    setIsProcessing(false);
  };

  // Add new employee
  const addEmployee = (code: string) => {
    if (employees.some(emp => emp.code === code)) {
      setMessage(`Employee ${code} already exists`);
      return;
    }

    const newEmployee: Employee = {
      id: Date.now(),
      code,
      timestamp: new Date().toLocaleString()
    };
    setEmployees(prev => [...prev, newEmployee]);
    setMessage(`Employee ${code} added`);
  };

  // Assign remote to available employee
  const assignRemote = (remoteCode: string) => {
    const availableEmployee = employees.find(emp => !emp.remote);
    if (!availableEmployee) {
      setMessage('No employees available for assignment');
      return;
    }

    if (employees.some(emp => emp.remote === remoteCode)) {
      setMessage(`Remote ${remoteCode} is already assigned`);
      return;
    }

    setEmployees(prev => prev.map(emp => 
      emp.id === availableEmployee.id ? { ...emp, remote: remoteCode } : emp
    ));
    setMessage(`Remote ${remoteCode} assigned to ${availableEmployee.code}`);
  };

  // Remove employee or remote assignment
  const removeEmployee = (id: number) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id));
    setMessage('Employee removed');
  };

  const removeRemote = (id: number) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, remote: undefined } : emp
    ));
    setMessage('Remote assignment removed');
  };

  const clearAll = () => {
    setEmployees([]);
    setMessage('All data cleared');
  };

  // QR Code Scanning Functions
  const startScanning = () => {
    setIsScanning(true);
    setMessage('');

    navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'environment' }
    }).then(stream => {
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().then(() => {
          animationFrameRef.current = requestAnimationFrame(scanQRCode);
        });
      }
    }).catch(err => {
      console.error('Camera error:', err);
      setMessage('Camera access denied');
      setIsScanning(false);
    });
  };

  const stopScanning = () => {
    setIsScanning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const scanQRCode = () => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(scanQRCode);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
      handleScanResult(code.data);
      stopScanning();
    } else {
      animationFrameRef.current = requestAnimationFrame(scanQRCode);
    }
  };

  const handleScanResult = (result: string) => {
    setInputValue(result);
    setIsProcessing(false);
  };

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  const availableEmployees = employees.filter(emp => !emp.remote);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Employee & Remote Assignment
        </h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <User className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Employees</p>
                <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <User className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Available</p>
                <p className="text-2xl font-bold text-gray-900">{availableEmployees.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <button
              onClick={clearAll}
              className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors text-sm"
            >
              Clear All Data
            </button>
          </div>
        </div>

        {/* Input Section */}
        {inputType && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {inputType === 'employee' ? 'Add Employee' : 'Assign Remote'}
              </h2>
              <button
                onClick={() => {
                  setInputType(undefined);
                  setInputValue('');
                  stopScanning();
                }}
                className="p-2 text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Input Mode Toggle */}
            <div className="flex mb-4">
              <button
                onClick={() => setScanMode('manual')}
                className={`flex-1 py-2 rounded-l-md ${scanMode === 'manual' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              >
                Manual Input
              </button>
              <button
                onClick={() => {
                  setScanMode('camera');
                  startScanning();
                }}
                className={`flex-1 py-2 rounded-r-md ${scanMode === 'camera' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              >
                Scan QR Code
              </button>
            </div>

            {/* Manual Input */}
            {scanMode === 'manual' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {inputType === 'employee' ? 'Employee ID' : 'Remote ID'}
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder={`Enter ${inputType === 'employee' ? 'employee' : 'remote'} ID`}
                  autoFocus
                />
              </div>
            )}

            {/* QR Scanner */}
            {scanMode === 'camera' && isScanning && (
              <div className="mb-4 relative bg-black rounded-md overflow-hidden">
                <video
                  ref={videoRef}
                  className="w-full h-48 object-cover"
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="border-2 border-white border-dashed rounded-md w-48 h-48 opacity-50"></div>
                </div>
              </div>
            )}

            {/* Next Assignment Info */}
            {inputType === 'remote' && availableEmployees.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-700">
                  Next assignment will go to: <span className="font-bold">{availableEmployees[0].code}</span>
                </p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={isProcessing || !inputValue.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-md transition-colors"
            >
              {isProcessing ? 'Processing...' : `Submit ${inputType === 'employee' ? 'Employee' : 'Remote'}`}
            </button>

            {message && (
              <div className={`mt-3 p-3 rounded-md flex items-center ${
                message.includes('added') || message.includes('assigned') 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                <AlertCircle className="mr-2" size={16} />
                {message}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!inputType && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Actions</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => setInputType('employee')}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-lg"
              >
                <User size={20} />
                Add Employee
              </button>
              <button
                onClick={() => setInputType('remote')}
                disabled={availableEmployees.length === 0}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg ${
                  availableEmployees.length === 0
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <Monitor size={20} />
                Assign Remote
              </button>
            </div>
          </div>
        )}

        {/* Employees Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Employees ({employees.length})
            </h2>
          </div>
          
          {employees.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No employees added yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remote</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {employees.map(employee => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-blue-600">{employee.code}</div>
                        <div className="text-xs text-gray-500">{employee.timestamp}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          employee.remote ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                        }`}>
                          {employee.remote ? (
                            <>
                              <CheckCircle className="mr-1" size={12} />
                              Assigned
                            </>
                          ) : (
                            <>
                              <User className="mr-1" size={12} />
                              Available
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {employee.remote ? (
                          <span className="font-mono text-green-600">{employee.remote}</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => employee.remote ? removeRemote(employee.id) : removeEmployee(employee.id)}
                          className="text-red-600 hover:text-red-800"
                          title={employee.remote ? 'Remove remote' : 'Remove employee'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScannerPage;