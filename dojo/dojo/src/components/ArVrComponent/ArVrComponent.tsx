import { useState, useEffect } from "react";
import Nav from "../HomeNav/nav";
import MaterialDisplay from "./ArVrDisplayComponent/ArVrDisplayComponent";
import UploadModal from "./ArVrUploadComponent/ArVrUploadComponent";


interface TrainingContent {
  id: string;
  description: string;
  arvr_file?: string;
  url_link?: string;
}

export default function ArVrComponent() {
  const [trainingContents, setTrainingContents] = useState<TrainingContent[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch AR/VR training contents on component mount
  useEffect(() => {
    const fetchArVrContents = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://127.0.0.1:8000/arvr-content/');
        // console.log(response)
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data: TrainingContent[] = await response.json();
        console.log(data);
        setTrainingContents(data);
        setLoading(false);
      } catch (error) {
        console.error('Fetch error:', error);
        setError('Failed to load AR/VR contents');
        setLoading(false);
      }
    };

    fetchArVrContents();
  }, []);

  const handleUploadSuccess = (newContent: TrainingContent) => {
    setTrainingContents([...trainingContents, newContent]);
  };

  const handleDeleteContent = (contentId: string) => {
    setTrainingContents(trainingContents.filter(content => content.id !== contentId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          <div className="text-gray-600">Loading AR/VR contents...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 mb-2">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Nav />
      <div className="max-w-7xl mx-auto p-6 pt-20">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
            AR/VR Training Materials
          </h1>
          <p className="text-gray-600 text-center">
            Upload and manage AR/VR training resources including 3D models, applications, and documentation
          </p>
        </div>

        {/* Upload Button */}
        <div className="mb-6 flex justify-center">
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2 shadow-md transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Upload AR/VR Content</span>
          </button>
        </div>

        {/* Content Display */}
        <MaterialDisplay
          trainingContents={trainingContents}
          onDeleteContent={handleDeleteContent}
        />

        {/* Upload Modal */}
        {showUploadModal && (
          <UploadModal
            showUploadModal={showUploadModal}
            setShowUploadModal={setShowUploadModal}
            onUploadSuccess={handleUploadSuccess}
          />
        )}
      </div>
    </>
  );
}