import { useState, FormEvent, useEffect } from 'react';

interface CustomTimePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  label: string;
  id: string;
}

type AmPm = 'AM' | 'PM';

const CustomTimePicker = ({ value, onChange, label, id }: CustomTimePickerProps) => {
  // Initialize state with separate digits
  const parseTimeValue = (timeValue: string | null) => {
    if (!timeValue) return { h1: '0', h2: '1', m1: '0', m2: '0', ampm: 'AM' as AmPm };
    
    // Handle format like "01:17 PM" or "02:56 PM"
    const match = timeValue.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      const hours = match[1].padStart(2, '0');
      const minutes = match[2];
      const period = match[3].toUpperCase() as AmPm;
      
      return {
        h1: hours[0],
        h2: hours[1],
        m1: minutes[0],
        m2: minutes[1],
        ampm: period
      };
    }
    
    return { h1: '0', h2: '1', m1: '0', m2: '0', ampm: 'AM' as AmPm };
  };

  const parsed = parseTimeValue(value);
  const [hour1, setHour1] = useState(parsed.h1);
  const [hour2, setHour2] = useState(parsed.h2);
  const [minute1, setMinute1] = useState(parsed.m1);
  const [minute2, setMinute2] = useState(parsed.m2);
  const [ampm, setAmpm] = useState<AmPm>(parsed.ampm);

  // Update component when value prop changes
  useEffect(() => {
    const parsed = parseTimeValue(value);
    setHour1(parsed.h1);
    setHour2(parsed.h2);
    setMinute1(parsed.m1);
    setMinute2(parsed.m2);
    setAmpm(parsed.ampm);
  }, [value]);

  const updateTime = (newHour1?: string, newHour2?: string, newMinute1?: string, newMinute2?: string, newAmPm?: AmPm) => {
    const h1 = newHour1 !== undefined ? newHour1 : hour1;
    const h2 = newHour2 !== undefined ? newHour2 : hour2;
    const m1 = newMinute1 !== undefined ? newMinute1 : minute1;
    const m2 = newMinute2 !== undefined ? newMinute2 : minute2;
    const period = newAmPm !== undefined ? newAmPm : ampm;
    
    const hours = `${h1}${h2}`;
    const minutes = `${m1}${m2}`;
    
    // Validate hours (01-12) and minutes (00-59)
    const hoursNum = parseInt(hours);
    const minutesNum = parseInt(minutes);
    
    if (hoursNum >= 1 && hoursNum <= 12 && minutesNum >= 0 && minutesNum <= 59) {
      const timeString = `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')} ${period}`;
      onChange(timeString);
    } else {
      // For invalid times, still show the selection but don't update the parent
      console.warn('Invalid time selected:', hours, minutes, period);
    }
  };

  const handleDigitChange = (
    value: string,
    setDigit: (value: string) => void,
    digitType: 'hour1' | 'hour2' | 'minute1' | 'minute2'
  ) => {
    setDigit(value);
    
    // Call updateTime with the new value immediately
    const updates: any = {};
    updates[digitType === 'hour1' ? 'newHour1' : 
           digitType === 'hour2' ? 'newHour2' :
           digitType === 'minute1' ? 'newMinute1' : 'newMinute2'] = value;
    
    setTimeout(() => {
      if (digitType === 'hour1') updateTime(value, hour2, minute1, minute2, ampm);
      else if (digitType === 'hour2') updateTime(hour1, value, minute1, minute2, ampm);
      else if (digitType === 'minute1') updateTime(hour1, hour2, value, minute2, ampm);
      else if (digitType === 'minute2') updateTime(hour1, hour2, minute1, value, ampm);
    }, 0);
  };

  const handleAmPmChange = (newAmPm: AmPm) => {
    setAmpm(newAmPm);
    // Call updateTime immediately with the new AM/PM value
    updateTime(hour1, hour2, minute1, minute2, newAmPm);
  };

  const clearTime = () => {
    setHour1('0');
    setHour2('1');
    setMinute1('0');
    setMinute2('0');
    setAmpm('AM');
    onChange('01:00 AM');
  };

  // Generate options for each digit position (0-9 for all)
  const getDigitOptions = () => {
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
      <option key={digit} value={digit.toString()}>{digit}</option>
    ));
  };

  // Check if current time is valid
  const currentHours = parseInt(`${hour1}${hour2}`);
  const currentMinutes = parseInt(`${minute1}${minute2}`);
  const isValidTime = currentHours >= 1 && currentHours <= 12 && currentMinutes >= 0 && currentMinutes <= 59;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className={`flex items-center space-x-2 p-3 border rounded-lg bg-white shadow-sm ${
        !isValidTime ? 'border-red-300 bg-red-50' : 'border-gray-300'
      }`}>
        <div className="flex items-center space-x-1">
          {/* Hours */}
          <select
            value={hour1}
            onChange={(e) => handleDigitChange(e.target.value, setHour1, 'hour1')}
            className="w-12 text-center text-lg font-medium border border-gray-200 rounded px-1 py-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {getDigitOptions()}
          </select>
          <select
            value={hour2}
            onChange={(e) => handleDigitChange(e.target.value, setHour2, 'hour2')}
            className="w-12 text-center text-lg font-medium border border-gray-200 rounded px-1 py-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {getDigitOptions()}
          </select>
          <span className="text-lg font-medium text-gray-500 mx-1">:</span>
          {/* Minutes */}
          <select
            value={minute1}
            onChange={(e) => handleDigitChange(e.target.value, setMinute1, 'minute1')}
            className="w-12 text-center text-lg font-medium border border-gray-200 rounded px-1 py-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {getDigitOptions()}
          </select>
          <select
            value={minute2}
            onChange={(e) => handleDigitChange(e.target.value, setMinute2, 'minute2')}
            className="w-12 text-center text-lg font-medium border border-gray-200 rounded px-1 py-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {getDigitOptions()}
          </select>
        </div>
        
        <div className="flex bg-gray-100 rounded-md ml-3">
          <button
            type="button"
            onClick={() => handleAmPmChange('AM')}
            className={`px-3 py-1 text-sm font-medium rounded-l-md transition-colors ${
              ampm === 'AM' 
                ? 'bg-indigo-600 text-white' 
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            AM
          </button>
          <button
            type="button"
            onClick={() => handleAmPmChange('PM')}
            className={`px-3 py-1 text-sm font-medium rounded-r-md transition-colors ${
              ampm === 'PM' 
                ? 'bg-indigo-600 text-white' 
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            PM
          </button>
        </div>

        <button
          type="button"
          onClick={clearTime}
          className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
          title="Reset to 01:00 AM"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-500">
          Select time using dropdowns (01-12 hours, 00-59 minutes)
        </p>
        {!isValidTime && (
          <p className="text-xs text-red-600 font-medium">
            Invalid time: {hour1}{hour2}:{minute1}{minute2} {ampm}
          </p>
        )}
      </div>
      {/* Display current selected time for debugging */}
      <div className="text-xs text-gray-400">
        Current selection: {hour1}{hour2}:{minute1}{minute2} {ampm}
        {value && ` | Parsed value: ${value}`}
      </div>
    </div>
  );
};

interface TimesState {
  attendance: string | null;
  'management-review': string | null;
  'advanced-manpower': string | null;
}

interface LoadingState {
  attendance: boolean;
  'management-review': boolean;
  'advanced-manpower': boolean;
}

const API_BASE_URL = 'http://127.0.0.1:8000';

const TaskTime = () => {
  const [times, setTimes] = useState<TimesState>({
    attendance: '01:00 AM',
    'management-review': '01:00 AM',
    'advanced-manpower': '01:00 AM'
  });
  const [isLoading, setIsLoading] = useState<LoadingState>({
    attendance: false,
    'management-review': false,
    'advanced-manpower': false
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleTimeChange = (taskId: keyof TimesState, value: string | null) => {
    console.log(`Time changed for ${taskId}:`, value); // Debug log
    setTimes(prev => ({
      ...prev,
      [taskId]: value
    }));
  };

  const handleSubmit = async (taskId: keyof TimesState, e: FormEvent) => {
    e.preventDefault();
    const timeInput = times[taskId];
    
    console.log(`Submitting time for ${taskId}:`, timeInput); // Debug log
    
    if (!timeInput) {
      setMessage({ text: 'Please select a time', type: 'error' });
      return;
    }

    // Validate the time format before sending
    const timeMatch = timeInput.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!timeMatch) {
      setMessage({ text: 'Invalid time format. Please select a valid time.', type: 'error' });
      return;
    }

    const hours = parseInt(timeMatch[1]);
    const minutes = parseInt(timeMatch[2]);
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
      setMessage({ text: 'Invalid time. Hours must be 1-12, minutes must be 0-59.', type: 'error' });
      return;
    }

    setIsLoading(prev => ({ ...prev, [taskId]: true }));
    setMessage({ text: '', type: '' });

    try {
      const url = `${API_BASE_URL}/set-task-time/${taskId}/`;
      const payload = { time: timeInput };
      
      console.log('Sending to API:', { url, payload }); // Debug log
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('API response:', data);
      
      setMessage({ text: `Time for ${getTaskName(taskId)} submitted successfully!`, type: 'success' });
      // Reset to default time after successful submission
      setTimes(prev => ({
        ...prev,
        [taskId]: '01:00 AM'
      }));
    } catch (error) {
      console.error('Submission error:', error);
      setMessage({ text: `Error submitting time for ${getTaskName(taskId)}. Please try again.`, type: 'error' });
    } finally {
      setIsLoading(prev => ({ ...prev, [taskId]: false }));
    }
  };

  const getTaskName = (taskId: keyof TimesState): string => {
    switch (taskId) {
      case 'attendance':
        return 'Attendance';
      case 'management-review':
        return 'Management Review';
      case 'advanced-manpower':
        return 'Advanced Manpower';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden md:max-w-2xl">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8">
          <div className="text-center text-white">
            <h1 className="text-3xl font-bold">Task Time Submission</h1>
            <p className="mt-2 text-indigo-100">Set time for different task types</p>
          </div>
        </div>

        <div className="p-6">
          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg border ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border-green-200' 
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              <div className="flex items-center">
                {message.type === 'success' ? (
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                {message.text}
              </div>
            </div>
          )}

          <div className="space-y-8">
            {/* Attendance Time */}
            <div className="space-y-4 border-b border-gray-200 pb-8">
              <CustomTimePicker
                value={times.attendance}
                onChange={(value) => handleTimeChange('attendance', value)}
                label="Attendance Time"
                id="attendance-time"
              />
              <button
                type="button"
                onClick={(e) => handleSubmit('attendance', e)}
                disabled={isLoading.attendance}
                className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white transition-all duration-200 ${
                  isLoading.attendance 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
              >
                {isLoading.attendance ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Attendance Time'
                )}
              </button>
            </div>

            {/* Management Review Time */}
            <div className="space-y-4 border-b border-gray-200 pb-8">
              <CustomTimePicker
                value={times['management-review']}
                onChange={(value) => handleTimeChange('management-review', value)}
                label="Management Review Time"
                id="management-time"
              />
              <button
                type="button"
                onClick={(e) => handleSubmit('management-review', e)}
                disabled={isLoading['management-review']}
                className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white transition-all duration-200 ${
                  isLoading['management-review'] 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
              >
                {isLoading['management-review'] ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Management Review Time'
                )}
              </button>
            </div>

            {/* Advanced Manpower Time */}
            <div className="space-y-4">
              <CustomTimePicker
                value={times['advanced-manpower']}
                onChange={(value) => handleTimeChange('advanced-manpower', value)}
                label="Advanced Manpower Time"
                id="manpower-time"
              />
              <button
                type="button"
                onClick={(e) => handleSubmit('advanced-manpower', e)}
                disabled={isLoading['advanced-manpower']}
                className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white transition-all duration-200 ${
                  isLoading['advanced-manpower'] 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
              >
                {isLoading['advanced-manpower'] ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Advanced Manpower Time'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskTime;