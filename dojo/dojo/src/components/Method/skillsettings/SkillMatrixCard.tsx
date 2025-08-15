import { useState } from 'react';
import { Save } from 'lucide-react';
import axios from 'axios'; // Make sure to install axios

const SHOP_DEPARTMENTS = [
  'Comp Section',
  'PI',
  'Fuel Pipe Assy',
  'CNC Valve Comp Grinding',
  'INJ Assy'
];

interface FormField {
  name: string;
  label: string;
  type: string;
  options?: string[];
}

const BASE_FORM_FIELDS: FormField[] = [
  { name: 'shop_department', label: 'Shop/Department', type: 'select', options: SHOP_DEPARTMENTS },
  { name: 'reviewed_by', label: 'Reviewed By', type: 'text' },
  { name: 'doc_no', label: 'Document No', type: 'text' },
  { name: 'rev_no', label: 'Revision No', type: 'text' },
  { name: 'page_no', label: 'Page No', type: 'text' },
  { name: 'updated_on', label: 'Updated On', type: 'date' },
  { name: 'next_review', label: 'Next Review', type: 'date' },
  { name: 'effective_date', label: 'Effective Date', type: 'date' }
];

interface SkillMatrixCardProps {
  onSubmit?: (data: any) => Promise<void>; // Make onSubmit optional since we'll handle submission internally
}

const SkillMatrixCard = ({ onSubmit }: SkillMatrixCardProps) => {
  const [formData, setFormData] = useState({
    shop_department: SHOP_DEPARTMENTS[0],
    reviewed_by: '',
    doc_no: '',
    rev_no: '',
    page_no: '1',
    updated_on: new Date().toISOString().split('T')[0],
    next_review: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    effective_date: new Date().toISOString().split('T')[0]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null); // Clear error when user makes changes
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      // If an onSubmit prop is provided, use that, otherwise use the default axios post
      if (onSubmit) {
        await onSubmit(formData);
      } else {
        await axios.post('http://127.0.0.1:8000/skill-matrix/', formData);
      }
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('Failed to save skill matrix. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    switch (field.type) {
      case 'select':
        return (
          <select
            name={field.name}
            value={formData[field.name as keyof typeof formData]}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            {field.options?.map((option, i) => (
              <option key={i} value={option}>{option}</option>
            ))}
          </select>
        );
      case 'date':
      case 'text':
      default:
        return (
          <input
            type={field.type}
            name={field.name}
            value={formData[field.name as keyof typeof formData]}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
        Skill Matrix Form
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BASE_FORM_FIELDS.map((field) => (
            <div key={field.name} className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                {field.label}
              </label>
              {renderField(field)}
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="mr-2" size={16} />
            {isSubmitting ? 'Saving...' : 'Save Skill Matrix'}
          </button>
        </div>

        {success && (
          <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded-md border border-green-200">
            Skill Matrix saved successfully!
          </div>
        )}
        
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
            {error}
          </div>
        )}
      </form>
    </div>
  );
};

export default SkillMatrixCard;