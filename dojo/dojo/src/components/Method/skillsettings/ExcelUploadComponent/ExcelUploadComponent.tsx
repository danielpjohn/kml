import { useState, useRef, ChangeEvent } from 'react';
import { FileUp, Loader2, X } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000';

interface UploadResponse {
  message: string;
  success_count: number;
  error_count: number;
  errors?: Array<{ row: number; error: string }>;
}

const ExcelUploadComponent = () => {
  // File upload state
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File upload handlers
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
      const response = await fetch(`${API_BASE_URL}/upload-operator-skills/`, {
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

  return (
    <div className="bg-white max-w-[1440px] mx-auto rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6 border-b pb-2">
        <h2 className="text-xl font-semibold text-gray-800 flex items-center">
          <FileUp className="mr-2" size={20} />
          Upload Operator Skills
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
              className="hidden"
            />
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
  );
};

export default ExcelUploadComponent;