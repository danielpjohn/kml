

import { useState } from 'react';
import { Settings, Shield, Truck } from 'lucide-react';
import ProductionOperations from './Components/ProductionOperations';
import QualityAssurance from './Components/QualityAssurance';
import SupplyChain from './Components/SupplyChain';
import Nav from '../../../HomeNav/nav';

// import QualityAssurance from './QualityAssurance';
// import SupplyChain from './SupplyChain';

const Level3 = () => {
  const [activeTab, setActiveTab] = useState<string>('production');

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
       <div className="h-14">
               <Nav />
             </div>
     

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('production')}
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === 'production'
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Production Operations</span>
            </button>
            <button
              onClick={() => setActiveTab('quality')}
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === 'quality'
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Quality Assurance</span>
            </button>
            <button
              onClick={() => setActiveTab('supply')}
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === 'supply'
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Supply Chain</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'production' && <ProductionOperations />}
          {activeTab === 'quality' && <QualityAssurance />}
          {activeTab === 'supply' && <SupplyChain />}
        </div>
      </div>
    </div>
  );
};

export default Level3;