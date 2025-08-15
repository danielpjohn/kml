import { useState, useRef, ChangeEvent } from 'react';
import { FileUp, Loader2, X } from 'lucide-react';
import Nav from '../../HomeNav/nav';

const API_BASE_URL = 'http://127.0.0.1:8000';

interface UploadResponse {
  message: string;
  success_count: number;
  error_count: number;
  errors?: Array<{ row: number; error: string }>;
}

interface EmployeeMaster {
  pay_code: string;
  card_no: string;
  sex: string;
  birth_date: string | null;
  name: string;
  guardian_name: string;
  department: string;
  section: string;
  desig_category: string | null;
  joining_date: string | null;
  auth_shift: string;
  shift_type: string;
  shift_pattern: string;
  first_weekly_off: string;
  second_weekly_off: string | null;
  second_weekly_off_fh: string | null;
  ot_allowed_rate: boolean;
  round_the_clock: boolean;
}

const MasterTableSettings = () => {
  // Define form fields configuration based on EmployeeMaster model
  const fields = [
    {
      name: 'pay_code',
      label: 'Pay Code',
      type: 'text',
      required: true,
      colSpan: 1
    },
    {
      name: 'card_no',
      label: 'Card Number',
      type: 'text',
      required: true,
      colSpan: 1
    },
    {
      name: 'name',
      label: 'Name',
      type: 'text',
      required: true,
      colSpan: 1
    },
    {
      name: 'guardian_name',
      label: 'Guardian Name',
      type: 'text',
      required: true,
      colSpan: 1
    },
    {
      name: 'sex',
      label: 'Sex',
      type: 'select',
      options: ['', 'M', 'F'],
      colSpan: 1
    },
    {
      name: 'birth_date',
      label: 'Birth Date',
      type: 'date',
      colSpan: 1
    },
    {
      name: 'department',
      label: 'Department',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'section',
      label: 'Section',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'desig_category',
      label: 'Designation Category',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'joining_date',
      label: 'Joining Date',
      type: 'date',
      colSpan: 1
    },
    {
      name: 'auth_shift',
      label: 'Auth Shift',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'shift_type',
      label: 'Shift Type',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'shift_pattern',
      label: 'Shift Pattern',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'first_weekly_off',
      label: 'First Weekly Off',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'second_weekly_off',
      label: 'Second Weekly Off',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'second_weekly_off_fh',
      label: 'Second Weekly Off FH',
      type: 'text',
      colSpan: 1
    },
    {
      name: 'ot_allowed_rate',
      label: 'OT Allowed Rate',
      type: 'checkbox',
      colSpan: 1
    },
    {
      name: 'round_the_clock',
      label: 'Round the Clock',
      type: 'checkbox',
      colSpan: 1
    }
  ];

  // File upload state
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual entry state
  const [employees, setEmployees] = useState<EmployeeMaster[]>([{
    pay_code: '',
    card_no: '',
    sex: '',
    birth_date: null,
    name: '',
    guardian_name: '',
    department: '',
    section: '',
    desig_category: null,
    joining_date: null,
    auth_shift: '',
    shift_type: '',
    shift_pattern: '',
    first_weekly_off: '',
    second_weekly_off: null,
    second_weekly_off_fh: null,
    ot_allowed_rate: false,
    round_the_clock: false
  }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // File upload handlers (same as before)
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setUploadResult(null);
      setUploadError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadError('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/upload-employee-excel/`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const result: UploadResponse = await response.json();
      setUploadResult(result);
    } catch (err) {
      console.error('Error uploading file:', err);
      setUploadError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Manual entry handlers
  const handleEmployeeChange = (index: number, field: keyof EmployeeMaster, value: string | boolean | null) => {
    const updatedEmployees = [...employees];
    updatedEmployees[index] = {
      ...updatedEmployees[index],
      [field]: value
    };
    setEmployees(updatedEmployees);
  };

 
  const removeEmployeeCard = (index: number) => {
    if (employees.length > 1) {
      const updatedEmployees = [...employees];
      updatedEmployees.splice(index, 1);
      setEmployees(updatedEmployees);
    }
  };

 const handleSubmit = async () => {
  setIsSubmitting(true);
  setSubmitError(null);
  setSubmitSuccess(false);

  // Validate required fields for the first employee only
  const firstEmployee = employees[0];
  const hasErrors = !firstEmployee.pay_code || !firstEmployee.card_no || 
                   !firstEmployee.name || !firstEmployee.guardian_name;

  if (hasErrors) {
    setSubmitError('Please fill all required fields (Pay Code, Card Number, Name, and Guardian Name)');
    setIsSubmitting(false);
    return;
  }

  try {
    // Always send just the first employee as a single object
    const response = await fetch(`${API_BASE_URL}/employees/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(firstEmployee), // Send single employee object
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Submission failed with status ${response.status}`);
    }

    setSubmitSuccess(true);
    
    // Reset form after successful submission
    setEmployees([{
      pay_code: '',
      card_no: '',
      sex: '',
      birth_date: null,
      name: '',
      guardian_name: '',
      department: '',
      section: '',
      desig_category: null,
      joining_date: null,
      auth_shift: '',
      shift_type: '',
      shift_pattern: '',
      first_weekly_off: '',
      second_weekly_off: null,
      second_weekly_off_fh: null,
      ot_allowed_rate: false,
      round_the_clock: false
    }]);
  } catch (err) {
    console.error('Error submitting employee:', err);
    setSubmitError(err instanceof Error ? err.message : 'Failed to submit employee');
  } finally {
    setIsSubmitting(false);
  }
};
  const renderField = (field: typeof fields[0], employee: EmployeeMaster, index: number) => {
    const value = employee[field.name as keyof EmployeeMaster];
    
    switch (field.type) {
      case 'select':
        return (
          <select
            value={value as string || ''}
            onChange={(e) => handleEmployeeChange(index, field.name as keyof EmployeeMaster, e.target.value || '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {field.options?.map(option => (
              <option key={option} value={option}>
                {option || 'Select'}
              </option>
            ))}
          </select>
        );
      case 'date':
        return (
          <input
            type="date"
            value={value as string || ''}
            onChange={(e) => handleEmployeeChange(index, field.name as keyof EmployeeMaster, e.target.value || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        );
      case 'checkbox':
        return (
          <input
            type="checkbox"
            checked={value as boolean || false}
            onChange={(e) => handleEmployeeChange(index, field.name as keyof EmployeeMaster, e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
        );
      default:
        return (
          <input
            type="text"
            value={value as string || ''}
            onChange={(e) => handleEmployeeChange(
              index, 
              field.name as keyof EmployeeMaster, 
              e.target.value || ''
            )}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required={field.required}
          />
        );
    }
  };

  return (
    <><Nav /><div className="space-y-8">
      {/* File Upload Section */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6 border-b pb-2">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <FileUp className="mr-2" size={20} />
            Upload Employee Master
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center space-x-4">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx,.xls,.csv"
                className="hidden" />
              <button
                onClick={triggerFileInput}
                className="inline-flex items-center px-4 py-2 bg-white border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                Select Excel
              </button>
              {file && (
                <div className="flex items-center">
                  <span className="text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded-md border border-gray-200">
                    {file.name}
                  </span>
                  <button
                    onClick={() => setFile(null)}
                    className="ml-2 text-gray-400 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className={`inline-flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${!file ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} />
                  Uploading...
                </>
              ) : (
                'Upload Excel'
              )}
            </button>
          </div>

          {uploadError && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
              {uploadError}
            </div>
          )}

          {uploadResult && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">Upload successful!</h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>
                      <span className="font-medium">Success:</span> {uploadResult.success_count} records
                    </p>
                    {uploadResult.error_count > 0 && (
                      <p>
                        <span className="font-medium">Errors:</span> {uploadResult.error_count} records
                      </p>
                    )}
                  </div>
                  {uploadResult.errors && uploadResult.errors.length > 0 && (
                    <div className="mt-3 border-t border-green-200 pt-3">
                      <h4 className="text-xs font-medium text-green-800 uppercase tracking-wider">Error details:</h4>
                      <ul className="mt-2 space-y-1">
                        {uploadResult.errors.map((error, i) => (
                          <li key={i} className="text-xs text-green-700">
                            Row {error.row}: {error.error}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Manual Entry Section */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
          Manual Entry
        </h2>

        <div className="space-y-6">
          {employees.map((employee, index) => (
            <div key={index} className="border rounded-lg p-4 relative">
              {employees.length > 1 && (
                <button
                  onClick={() => removeEmployeeCard(index)}
                  className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500"
                  aria-label="Remove employee"
                >
                  <X size={18} />
                </button>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map(field => (
                  <div key={field.name} className={`col-span-${field.colSpan}`}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label}
                      {field.required && <span className="text-red-500"> *</span>}
                    </label>
                    {renderField(field, employee, index)}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* <button
            onClick={addEmployeeCard}
            className="flex items-center px-4 py-2 text-blue-600 hover:text-blue-800"
          >
            <Plus className="mr-2" size={18} />
            Add Another Employee
          </button> */}

          <div className="pt-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`w-full flex justify-center items-center px-4 py-2 rounded-md text-white ${isSubmitting ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Submitting...
                </>
              ) : (
                'Submit Employees'
              )}
            </button>
          </div>

          {submitError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-md border border-red-200">
              {submitError}
            </div>
          )}

          {submitSuccess && (
            <div className="p-3 bg-green-50 text-green-700 rounded-md border border-green-200">
              Employees submitted successfully!
            </div>
          )}
        </div>
      </div>
    </div></>
  );
};

export default MasterTableSettings;