import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { registerUser, clearError } from "../user/Slice/UserSlice";
import { AppDispatch, RootState } from "../../store/store";
import { currentRole } from "../Login/Slice/LoginSlice";

interface ApiError {
  message?: string;
  errors?: {
    [key: string]: string;
  };
}
interface AuthState {
  loading: boolean;
  error: ApiError | null;
}

const ROLE_CHOICES = [
  { value: "developer", label: "Developer" },
  { value: "management", label: "Management" },
  { value: "admin", label: "Admin" },
  { value: "instructor", label: "Instructor" },
];

interface HQ {
  id: number;
  name: string;
}

interface Factory {
  id: number;
  name: string;
  hq: number;
}

interface Department {
  id: number;
  name: string;
  factory: number;
}

const AddUserForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const userRole = useSelector(currentRole);
  const { loading, error } = useSelector((state: RootState) => state.auth as AuthState);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    employeeid: "",
    role: "",
    first_name: "",
    last_name: "",
    hq: "",
    factory: "",
    department: "",
  });

  const [errors, setErrors] = useState({
    email: false,
    password: false,
    employeeid: false,
    role: false,
    first_name: false,
    last_name: false,
    hq: false,
    factory: false,
    department: false,
  });

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hqs, setHqs] = useState<HQ[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Fetch HQs on component mount
  useEffect(() => {
    const fetchHqs = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/hq/');
        const data = await response.json();
        setHqs(data);
      } catch (err) {
        console.error("Failed to fetch HQs:", err);
        setErrorMessage("Failed to fetch HQs. Please try again.");
      }
    };
    fetchHqs();

    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Clear messages after 3 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  // Fetch factories when HQ is selected
  const handleHqChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const hqId = e.target.value;
    setFormData({
      ...formData,
      hq: hqId,
      factory: "",
      department: ""
    });

    if (hqId) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/factories/?hq=${hqId}`);
        const data = await response.json();
        setFactories(data);
        setDepartments([]);
      } catch (err) {
        console.error("Failed to fetch factories:", err);
        setErrorMessage("Failed to fetch factories. Please try again.");
      }
    } else {
      setFactories([]);
      setDepartments([]);
    }
  };

  // Fetch departments when factory is selected
  const handleFactoryChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const factoryId = e.target.value;
    setFormData({
      ...formData,
      factory: factoryId,
      department: ""
    });

    if (factoryId) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/departments/?factory=${factoryId}`);
        const data = await response.json();
        setDepartments(data);
      } catch (err) {
        console.error("Failed to fetch departments:", err);
        setErrorMessage("Failed to fetch departments. Please try again.");
      }
    } else {
      setDepartments([]);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setErrors({
      ...errors,
      [name]: false,
    });

    if (error) {
      dispatch(clearError());
    }
  };

  const validatePassword = (password: string) => {
    const regex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+[\]{}|;:',.<>?/]).{6,}$/;
    return regex.test(password);
  };

  const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { first_name, last_name, email, password, employeeid, role, hq, factory, department } = formData;

    const newErrors = {
      first_name: !first_name,
      last_name: !last_name,
      email: !email,
      password: !password || !validatePassword(password),
      employeeid: !employeeid,
      role: !role,
      hq: !hq,
      factory: !factory,
      department: !department,
    };

    if (Object.values(newErrors).some((error) => error)) {
      setErrors(newErrors);
      setErrorMessage("Please fill in all required fields correctly.");
      return;
    }

    try {
      const resultAction = await dispatch(registerUser(formData));

      if (registerUser.fulfilled.match(resultAction)) {
        setSuccessMessage("User added successfully!");
        // Reset form
        setFormData({
          email: "",
          password: "",
          employeeid: "",
          role: "",
          first_name: "",
          last_name: "",
          hq: "",
          factory: "",
          department: "",
        });
      } else if (registerUser.rejected.match(resultAction)) {
        // Handle the error properly
        const errorMsg = (resultAction.payload as { message?: string })?.message ||
          (resultAction.error as { message?: string })?.message ||
          "Failed to add user. Please try again.";
        setErrorMessage(errorMsg);
      }
    } catch (err) {
      const error = err as Error;
      setErrorMessage(error.message || "An unexpected error occurred");
    }
  };

  const getFieldError = (fieldName: string) => {
    if (error?.errors?.[fieldName]) {
      return error.errors[fieldName];
    }
    return null;
  };

  if (userRole !== "admin") {
    return <h2 className="text-center text-red-600 font-semibold mt-10">Not enough credentials to access this page.</h2>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow rounded-lg mt-10">
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Add User</h2>

      {/* Success and Error Messages */}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { id: 'first_name', label: 'First Name', type: 'text' },
          { id: 'last_name', label: 'Last Name', type: 'text' },
          { id: 'email', label: 'Email', type: 'email' },
          { id: 'password', label: 'Password', type: 'password', placeholder: 'Password (must include uppercase, lowercase, number, and special character)' },
          { id: 'employeeid', label: 'Employee ID', type: 'text' },
        ].map(({ id, label, type, placeholder }) => (
          <div key={id} className="flex flex-col">
            <label htmlFor={id} className="font-medium text-sm mb-1 text-gray-700">{label}</label>
            <input
              type={type}
              id={id}
              name={id}
              value={formData[id as keyof typeof formData]}
              onChange={handleInputChange}
              className={`border rounded px-3 py-2 text-sm ${errors[id as keyof typeof errors] || getFieldError(id) ? 'border-red-500' : 'border-gray-300'}`}
              placeholder={placeholder || `Enter ${label}`}
            />
            {errors[id as keyof typeof errors] && <p className="text-red-500 text-xs mt-1">{label} is required.</p>}
            {getFieldError(id) && <p className="text-red-500 text-xs mt-1">{getFieldError(id)}</p>}
            {id === 'password' && formData.password && !validatePassword(formData.password) && (
              <p className="text-red-500 text-xs mt-1">
                Password must contain at least 6 characters including uppercase, lowercase, number, and special character
              </p>
            )}
          </div>
        ))}

        {/* HQ Dropdown */}
        <div className="flex flex-col">
          <label htmlFor="hq" className="font-medium text-sm mb-1 text-gray-700">HQ</label>
          <select
            id="hq"
            name="hq"
            value={formData.hq}
            onChange={handleHqChange}
            className={`border rounded px-3 py-2 text-sm ${errors.hq ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">Select HQ</option>
            {hqs.map((hq: HQ) => (
              <option key={hq.id} value={hq.id}>{hq.name}</option>
            ))}
          </select>
          {errors.hq && <p className="text-red-500 text-xs mt-1">HQ is required.</p>}
          {getFieldError('hq') && <p className="text-red-500 text-xs mt-1">{getFieldError('hq')}</p>}
        </div>

        {/* Factory Dropdown */}
        <div className="flex flex-col">
          <label htmlFor="factory" className="font-medium text-sm mb-1 text-gray-700">Factory</label>
          <select
            id="factory"
            name="factory"
            value={formData.factory}
            onChange={handleFactoryChange}
            disabled={!formData.hq}
            className={`border rounded px-3 py-2 text-sm ${errors.factory ? 'border-red-500' : 'border-gray-300'} ${!formData.hq ? 'bg-gray-100' : ''}`}
          >
            <option value="">Select Factory</option>
            {factories.map(factory => (
              <option key={factory.id} value={factory.id}>{factory.name}</option>
            ))}
          </select>
          {errors.factory && <p className="text-red-500 text-xs mt-1">Factory is required.</p>}
          {getFieldError('factory') && <p className="text-red-500 text-xs mt-1">{getFieldError('factory')}</p>}
        </div>

        {/* Department Dropdown */}
        <div className="flex flex-col">
          <label htmlFor="department" className="font-medium text-sm mb-1 text-gray-700">Department</label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleInputChange}
            disabled={!formData.factory}
            className={`border rounded px-3 py-2 text-sm ${errors.department ? 'border-red-500' : 'border-gray-300'} ${!formData.factory ? 'bg-gray-100' : ''}`}
          >
            <option value="">Select Department</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          {errors.department && <p className="text-red-500 text-xs mt-1">Department is required.</p>}
          {getFieldError('department') && <p className="text-red-500 text-xs mt-1">{getFieldError('department')}</p>}
        </div>

        {/* Role Dropdown */}
        <div className="flex flex-col">
          <label htmlFor="role" className="font-medium text-sm mb-1 text-gray-700">Role</label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            className={`border rounded px-3 py-2 text-sm ${errors.role || getFieldError('role') ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">Select a role</option>
            {ROLE_CHOICES.map((role) => (
              <option key={role.value} value={role.value}>{role.label}</option>
            ))}
          </select>
          {errors.role && <p className="text-red-500 text-xs mt-1">Role is required.</p>}
          {getFieldError('role') && <p className="text-red-500 text-xs mt-1">{getFieldError('role')}</p>}
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 ${loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white font-bold text-sm rounded transition flex justify-center items-center`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : 'Add User'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddUserForm;