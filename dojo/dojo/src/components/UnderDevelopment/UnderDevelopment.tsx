import React from 'react';
import { Construction } from 'lucide-react';
import Nav from '../HomeNav/nav';

const UnderDevelopment: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <Nav />

      <div className="flex-grow flex flex-col items-center justify-center text-center px-6 py-16">
        <div className="bg-white border border-gray-300 shadow-lg rounded-2xl max-w-2xl w-full p-10">
          <div className="flex justify-center mb-6">
            <Construction className="w-20 h-20 text-yellow-500 animate-bounce" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
            Page Under Development
          </h1>
          <p className="text-lg text-gray-600">
            🚧 This feature is currently being built. We're working hard to make it awesome. Please check back later!
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnderDevelopment;
