// src/components/machine/MachineAllocations.tsx
import React, { useState, useEffect } from 'react';
import {
  fetchMachineAllocations,
  createMachineAllocation,
  updateMachineAllocation,
  deleteMachineAllocation,
  fetchMachines
} from './api';
import {
  MachineAllocation,
  Machine,
  OperatorMaster,
  MachineAllocationRequest
} from './types';
import Nav from '../HomeNav/nav';
import axios from 'axios';
import { FiEdit2, FiTrash2, FiPlus, FiX, FiCheck } from 'react-icons/fi';
import { PulseLoader } from 'react-spinners';

const API_BASE_URL = 'http://127.0.0.1:8000';

const MachineAllocations: React.FC = () => {
  const [allocations, setAllocations] = useState<MachineAllocation[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [employees, setEmployees] = useState<OperatorMaster[]>([]);
  const [formData, setFormData] = useState<Partial<MachineAllocation>>({
    machine: 0,
    employee: 0
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingEmployees, setIsFetchingEmployees] = useState(false);

  const fields = [
    {
      name: 'machine',
      label: 'Machine',
      type: 'select',
      options: machines.map(m => ({ value: m.id, label: m.name, level: m.level })),
      required: true
    },
    {
      name: 'employee',
      label: 'Employee',
      type: 'select',
      options: employees.map(e => ({
        value: e.id,
        label: e.name || `Employee ${e.id}`,
        level: e.level
      })),
      required: true,
      disabled: !formData.machine
    },
  ];

  console.log(fields)

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (formData.machine) {
      // Extract the machine ID whether it's a number or object
      const machineId = typeof formData.machine === 'object'
        ? formData.machine.id
        : formData.machine;
      fetchEligibleEmployees(machineId);
    } else {
      setEmployees([]);
      setFormData(prev => ({ ...prev, employee: 0 }));
    }
  }, [formData.machine]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [allocs, machs] = await Promise.all([
        fetchMachineAllocations(),
        fetchMachines(),
      ]);

      setAllocations(allocs.map(a => ({
        ...a,
        // Ensure machine is either the ID or has the minimal object structure
        machine: typeof a.machine === 'object'
          ? { id: a.machine.id, name: a.machine.name }
          : a.machine
      })));

      setMachines(machs);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEligibleEmployees = async (machineId: number) => {
    setIsFetchingEmployees(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/employees-machine-allocations/eligible-employees/?machine_id=${machineId}`);
      console.log('Eligible employees response:', response.data); // Add this line
      setEmployees(response.data || []);
      if (response.data.length === 0) {
        setFormData(prev => ({ ...prev, employee: 0 }));
      }
      // Reset employee selection if current selection is not in the new list
      if (formData.employee && !response.data.some((e: OperatorMaster) => e.id === formData.employee)) {
        setFormData(prev => ({ ...prev, employee: 0 }));
      }
    } catch (error) {
      console.error('Error fetching eligible employees:', error);
    } finally {
      setIsFetchingEmployees(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: Number(value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Ensure we have numbers
      const machineId = Number(formData.machine);
      const employeeId = Number(formData.employee);

      if (!machineId || !employeeId) {
        throw new Error('Both machine and employee are required');
      }

      const apiData: MachineAllocationRequest = {
        machine_id: machineId,
        employee_id: employeeId
      };

      if (editingId) {
        await updateMachineAllocation(editingId, apiData);
      } else {
        await createMachineAllocation(apiData);
      }
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving allocation:', error);
    }
  };
  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this allocation?')) {
      try {
        await deleteMachineAllocation(id);
        loadData();
      } catch (error) {
        console.error('Error deleting allocation:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      machine: 0,
      employee: 0
    });
    setEditingId(null);
  };

  return (
    <><Nav />
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 pt-20">
          <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">Machine Allocations</h1>

          {/* Form Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h2 className="text-xl font-semibold mb-4 text-gray-700 flex items-center">
              {editingId ? (
                <>
                  <FiEdit2 className="mr-2" />
                  Edit Allocation
                </>
              ) : (
                <>
                  <FiPlus className="mr-2" />
                  Add New Allocation
                </>
              )}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fields.map(field => (
                  <div key={field.name} className="mb-4">
                    <label className="block text-gray-600 text-sm font-medium mb-2" htmlFor={field.name}>
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    {field.type === 'select' ? (
                      <div className="relative">
                        <select
                          id={field.name}
                          name={field.name}
                          value={formData[field.name as keyof typeof formData] as string | number}
                          onChange={handleInputChange}
                          className={`block w-full px-4 py-2.5 text-gray-700 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${field.disabled ? 'bg-gray-50 cursor-not-allowed' : ''
                            }`}
                          required={field.required}
                          disabled={field.disabled || isFetchingEmployees} // Add this
                        >
                          <option value="">Select {field.label}</option>
                          {isFetchingEmployees ? (
                            <option value="" disabled>Loading employees...</option>
                          ) : (
                            field.options?.map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label} - Level {option.level}
                              </option>
                            ))
                          )}
                        </select>
                        {field.name === 'employee' && isFetchingEmployees && (
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                            <PulseLoader size={6} color="#3b82f6" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <input
                        type={field.type}
                        id={field.name}
                        name={field.name}
                        value={formData[field.name as keyof typeof formData] as string | number || ''}
                        onChange={handleInputChange}
                        className="block w-full px-4 py-2.5 text-gray-700 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required={field.required} />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-6 space-x-3">
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    <FiX className="mr-2" />
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex items-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  disabled={isFetchingEmployees}
                >
                  <FiCheck className="mr-2" />
                  {editingId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>

          {/* Allocation List Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-700">Allocation List</h2>
              {isLoading && <PulseLoader size={8} color="#3b82f6" />}
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <PulseLoader size={12} color="#3b82f6" />
              </div>
            ) : allocations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No allocations found. Create one to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Machine
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Allocated At
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Approval Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {allocations.map(allocation => (
                      <tr key={allocation.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {typeof allocation.machine === 'object'
                            ? allocation.machine.name
                            : machines.find(m => m.id === allocation.machine)?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {allocation.employee}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(allocation.allocated_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {allocation.approval_status}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">

                          <button
                            onClick={() => handleDelete(allocation.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <FiTrash2 />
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
      </div></>
  );
};

export default MachineAllocations;