import { useState } from 'react';
import Nav from "../HomeNav/nav";
import { useNavigate } from "react-router-dom";

const Report = () => {
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadSuccess, setDownloadSuccess] = useState(false);

    const handleDownload = async () => {
        try {
            setIsDownloading(true);
            setDownloadSuccess(false);
            const response = await fetch('http://127.0.0.1:8000/employees-excel/export_excel/');
            
            if (!response.ok) {
                throw new Error('Failed to download file');
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'master_table.xlsx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            setDownloadSuccess(true);
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download the file. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <>
            <Nav />
            <div className='bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 pt-5'>
                <div className='max-w-4xl mx-auto'>
                    <h1 className='text-3xl font-bold text-gray-800 text-center mb-6'>
                        Employee Reports
                    </h1>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                        {/* Employee History Card */}
                        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                            <h2 className="text-xl font-semibold text-gray-800 mb-3">Employee History</h2>
                            <p className="text-gray-600 mb-4">
                                Complete record of all employee changes and updates.
                            </p>
                            <button 
                                onClick={() => navigate('/EmployeeHistorySearch', { state: { fromReport: true } })}
                                className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
                            >
                                Access Report →
                            </button>
                        </div>

                        {/* Master Table Card - Updated with download functionality */}
                        <div className='bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-500'>
                            <h2 className='text-xl font-semibold text-gray-800 mb-3'>
                                Master Table
                            </h2>
                            <p className='text-gray-600 mb-4'>
                                Current snapshot of all employee records.
                            </p>
                            
                            <div className="space-y-2">
                                <button 
                                    className='text-indigo-600 hover:text-indigo-800 font-medium block'
                                    onClick={() => navigate('/MasterTable', { state: { fromReport: true } })}
                                >
                                    View Report →
                                </button>
                                
                                <button
                                    onClick={handleDownload}
                                    disabled={isDownloading}
                                    className={`text-indigo-600 hover:text-indigo-800 font-medium flex items-center ${
                                        isDownloading ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                >
                                    {isDownloading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Downloading...
                                        </>
                                    ) : (
                                        'Download Excel →'
                                    )}
                                </button>
                            </div>

                            {downloadSuccess && (
                                <div className="mt-3 p-2 bg-green-100 border border-green-400 text-green-700 rounded text-sm">
                                    Download completed successfully!
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Report;