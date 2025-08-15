import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { processData } from '../../Processdata';
import Navbar from '../../../../../Navbar/Navbar';

const Lv2Subhead: React.FC = () => {
  const { sectionId, subheadingId } = useParams<{ sectionId: string; subheadingId: string }>();
  const navigate = useNavigate();
  const section = processData[Number(sectionId)];
  const subheading = section?.subheadings[Number(subheadingId)];

  if (!subheading) return <div>Subheading not found</div>;

  return (
    <>
      <Navbar heading={subheading.name} />
      <div className="p-4">
        {subheading.subcontent.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subheading.subcontent.map((step, index) => (
              <div 
                key={index}
                className="relative overflow-hidden border border-gray-200 rounded-lg cursor-pointer group shadow-md hover:shadow-lg transition-all duration-300 h-[220px] flex flex-col"
                onClick={() => {
                  const encodedLevel = encodeURIComponent('Level 2');
                  navigate(`/level-training/${encodedLevel}`);
                }}
              >
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-2xl font-bold text-[#1c2a4d] mb-1 group-hover:text-white transition-colors duration-300 z-10">
                    Step {index + 1}
                  </h3>
                  <h3 className="text-2xl font-bold text-gray-600 mb-1 group-hover:text-white transition-colors duration-300 z-10">
                    {step}
                  </h3>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 w-0 group-hover:w-full transition-all duration-500 ease-out z-0"></div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No process steps defined for this subheading</p>
        )}
      </div>
    </>
  );
};

export default Lv2Subhead;