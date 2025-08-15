import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface CardProps {
  getUrl: string;
  layout?: 'row' | 'column';
  width?: string;
  height?: string;
  dataKeys?: string[];
  disableDataKeys?: boolean;
}

const CardProps: React.FC<CardProps> = ({
  getUrl,
  layout = 'row',
  width = 'w-64',
  height = 'h-32',
  dataKeys = [],
  disableDataKeys = false,
}) => {
  const [dataItems, setDataItems] = useState<[string, any][]>([]);

  useEffect(() => {
    axios.get(getUrl)
      .then((res) => {
        let entries = Object.entries(res.data);

        if (disableDataKeys && dataKeys.length > 0) {
          entries = entries.filter(([key]) => dataKeys.includes(key));
        }

        setDataItems(entries);
      })
      .catch((err) => {
        console.error('Error fetching card data:', err);
      });
  }, [getUrl, dataKeys, disableDataKeys]);

  return (
    <div className={`flex ${layout === 'row' ? 'flex-row' : 'flex-col'} flex-wrap gap-4`}>
      {dataItems.map(([key, value], index) => (
        <div
          key={index}
          className={`bg-white shadow-md rounded-lg p-4 ${width} ${height} flex flex-col justify-center items-center`}
        >
          <h3 className="text-sm font-medium text-gray-700 capitalize">{key.replace(/_/g, ' ')}</h3>
          <p className="text-2xl font-bold text-blue-600 mt-1">{value}</p>
        </div>
      ))}
    </div>
  );
};

export default CardProps;

