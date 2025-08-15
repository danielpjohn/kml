import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../HomeNav/nav';

interface Level {
  name: string;
  subheading: string;
}

const LevelWiseTraining: React.FC = () => {
  const navigate = useNavigate();
  const [levels] = useState<Level[]>([
    {
      name: 'Level 0',
      subheading: '',
    },
    {
      name: 'Level 1',
      subheading: 'Basic Training DOJO',
    },
    {
      name: 'Level 2',
      subheading: '',
    },
    {
      name: 'Level 3',
      subheading: '',
    },
    {
      name: 'Level 4',
      subheading: '',
    },
    {
      name: 'Multiskilling',
      subheading: '',
    },
    {
      name: 'Refresher Training',
      subheading: '',
    },
    {
      name: 'HANCHOU',
      subheading: '',
    },
    {
      name: 'SHOKU CHOU',
      subheading: '',
    },
  ]);

  const handleClick = (level: Level) => {
    if(level.name === 'Level 2'){
      navigate('/lvl2');
    }
    else if(level.name === 'Level 3'){
      navigate('/Level3');
    }
    else if(level.name === 'Level 4'){
      navigate('/Level4');
    }
    else if(level.name === 'Level 1'){
      navigate('/Level1');
    }
    else if(level.name === 'Multiskilling'){
      navigate('/allocation');
    }
    else if(level.name === 'Refresher Training'){
      navigate('/refreshment');
    }
     else if(level.name === 'HANCHOU'){
      navigate('/Hanchou');
    }
     else if(level.name === 'SHOKU CHOU'){
      navigate('/Shokuchou');
    }
      else if(level.name === 'Level 0'){
      navigate('/UnderDevelopment');
    }
    else {
      navigate(`UnderDevelopment`);
    }
  };

  const getGradientStyle = (index: number) => {
    const gradients = [
         // yellow
      'linear-gradient(90deg, #9c27b0, #673ab7)',      // purple
      'linear-gradient(90deg, #03a9f4, #00bcd4)',      // light-blue
      'linear-gradient(90deg, #4caf50, #8bc34a)',      // light-green
      'linear-gradient(90deg, #ff9800, #f44336)',      // orange
      'linear-gradient(90deg, #1976d2, #303f9f)',      // dark-blue
      'linear-gradient(90deg, #f44336, #e91e63)'       // red
    ];
    
    return gradients[index % gradients.length];
  };

  return (
    <div>
      <Nav />
      <div className="mx-auto px-4 py-8 pt-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {levels.map((level, index) => {
            const gradientStyle = getGradientStyle(index);
            
            return (
              <div
                key={index}
                onClick={() => handleClick(level)}
                className={`
                  bg-white border border-gray-200 rounded-lg cursor-pointer 
                  shadow-md hover:shadow-lg transition-all duration-300 
                  h-[220px] w-full flex flex-col
                  relative overflow-hidden
                  group
                `}
              >
                {/* Gradient border top */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ background: gradientStyle }}
                ></div>
                
                <div className="p-5 flex-1 flex flex-col">
                  {level.subheading && (
                    <h3 className="text-2xl font-bold text-[#1c2a4d] mb-1 group-hover:text-white transition-colors duration-300 z-10">
                      {level.subheading}
                    </h3>
                  )}
                  <h3 className="text-2xl font-bold text-gray-600 group-hover:text-white transition-colors duration-300 z-10">
                    {level.name}
                  </h3>
                </div>
                
                {/* Hover overlay effect - using the same gradient */}
                <div 
                  className="absolute inset-0 w-0 group-hover:w-full transition-all duration-500 ease-out z-0 opacity-0 group-hover:opacity-100"
                  style={{ background: gradientStyle }}
                ></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LevelWiseTraining;