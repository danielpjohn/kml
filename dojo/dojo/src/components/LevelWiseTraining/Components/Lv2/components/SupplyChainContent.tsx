import { Truck } from 'lucide-react';

interface SupplyChainItem {
  id: string;
  title: string;
  icon: typeof Truck;
}

const SupplyChainContent = () => {
  const staticSupplyChainData: SupplyChainItem[] = [
    { id: 'sc-1', title: 'Raw Material Procurement', icon: Truck },
    { id: 'sc-2', title: 'Vendor Management', icon: Truck },
    { id: 'sc-3', title: 'Inventory Control', icon: Truck },
    { id: 'sc-4', title: 'Logistics Coordination', icon: Truck },
    { id: 'sc-5', title: 'Supplier Quality', icon: Truck },
    { id: 'sc-6', title: 'Distribution Center', icon: Truck },
    { id: 'sc-7', title: 'Transportation Fleet', icon: Truck },
    { id: 'sc-8', title: 'Delivery Tracking', icon: Truck }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {staticSupplyChainData.map((item) => (
        <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-lg">
              <item.icon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{item.title}</h3>
              <p className="text-sm text-gray-500">Supply Chain</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SupplyChainContent;