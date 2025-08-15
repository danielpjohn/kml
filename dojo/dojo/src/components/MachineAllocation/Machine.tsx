import React, { useState, useEffect } from 'react';
import { fetchMachines, createMachine, updateMachine, deleteMachine } from './api';
import { Machine, LEVEL_CHOICES } from './types';
import Nav from '../HomeNav/nav';
import { FiEdit2, FiTrash2, FiPlus, FiX, FiCheck, FiImage } from 'react-icons/fi';

const Machines: React.FC = () => {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [formData, setFormData] = useState<Partial<Machine>>({
    name: '',
    level: 1,
    process: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fields = [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'level', label: 'Level', type: 'select', options: LEVEL_CHOICES, required: true },
    { name: 'process', label: 'Process', type: 'text', required: false },
    { name: 'image', label: 'Image', type: 'file', required: false },
  ];

  useEffect(() => {
    loadMachines();
  }, []);

  const loadMachines = async () => {
    setIsLoading(true);
    try {
      const data = await fetchMachines();
      if (!Array.isArray(data)) {
        console.error('Invalid data format received:', data);
        throw new Error('Server returned invalid data format');
      }
      setMachines(data);
    } catch (error) {
      console.error('Error loading machines:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        data.append(key, value.toString());
      }
    });

    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      if (editingId) {
        await updateMachine(editingId, data);
      } else {
        await createMachine(data);
      }
      resetForm();
      loadMachines();
    } catch (error) {
      console.error('Error saving machine:', error);
    }
  };

  const handleEdit = (machine: Machine) => {
    setFormData({
      name: machine.name,
      level: machine.level,
      process: machine.process || '',
    });
    setEditingId(machine.id);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this machine?')) {
      try {
        await deleteMachine(id);
        loadMachines();
      } catch (error) {
        console.error('Error deleting machine:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      level: 1,
      process: '',
    });
    setImageFile(null);
    setEditingId(null);
  };
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <><Nav />
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 pt-20">
          <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">Machines Management</h1>

          {/* Form Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h2 className="text-xl font-semibold mb-4 text-gray-700 flex items-center">
              {editingId ? (
                <>
                  <FiEdit2 className="mr-2" />
                  Edit Machine
                </>
              ) : (
                <>
                  <FiPlus className="mr-2" />
                  Add New Machine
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
                      <select
                        id={field.name}
                        name={field.name}
                        value={formData[field.name as keyof typeof formData] as string | number}
                        onChange={handleInputChange}
                        className="block w-full px-4 py-2.5 text-gray-700 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required={field.required}
                      >
                        {field.options?.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'file' ? (
                      <div className="flex items-center">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <FiImage className="w-8 h-8 mb-3 text-gray-400" />
                            <p className="mb-2 text-sm text-gray-500">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">
                              {imageFile ? imageFile.name : 'PNG, JPG, JPEG (MAX. 5MB)'}
                            </p>
                          </div>
                          <input
                            id={field.name}
                            type="file"
                            className="hidden"
                            onChange={handleFileChange}
                            accept="image/*" />
                        </label>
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
                  className="flex items-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <FiCheck className="mr-2" />
                  {editingId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>

          {/* Machine List Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-700">Machine List</h2>
              {isLoading && (
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
              )}
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : machines.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No machines found. Create one to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {machines.map(machine => (
                  <div key={machine.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1">
                    <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden relative">
                      {machine.image ? (
                        <img
                          src={machine.image.startsWith('http') ? machine.image : `http://127.0.0.1:8000${machine.image}`}
                          alt={machine.name}
                          className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-gray-400 flex flex-col items-center p-4">
                          <FiImage className="w-12 h-12 mb-2" />
                          <span>No image available</span>
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {LEVEL_CHOICES.find(l => l.value === machine.level)?.label}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">{machine.name}</h3>
                      {machine.process && (
                        <div className="mb-3">
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Process:</span> {machine.process}
                          </p>
                        </div>
                      )}
                      <div className="flex justify-between items-center mt-4">
                        <button
                          onClick={() => handleEdit(machine)}
                          className="text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium"
                        >
                          <FiEdit2 className="mr-1" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(machine.id)}
                          className="text-red-600 hover:text-red-800 flex items-center text-sm font-medium"
                        >
                          <FiTrash2 className="mr-1" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div></>
  );
};

export default Machines;