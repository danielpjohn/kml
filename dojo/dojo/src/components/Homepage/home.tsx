import React, { useState, useEffect } from "react";
import Nav from "../HomeNav/nav";
import Tile from "./Tile";
import { tiles } from "./tileData";

interface CompanyLogo {
  id: number;
  name: string;
  logo: string;
  uploaded_at: string;
}

const Home: React.FC = () => {
  const [companyLogo, setCompanyLogo] = useState<CompanyLogo | null>(null);
  const [logoLoading, setLogoLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyLogo = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/logos/");
        const data = await response.json();

        // Get the first logo or the most recent one
        if (data && data.length > 0) {
          setCompanyLogo(data[0]); // or data[data.length - 1] for most recent
        }
      } catch (error) {
        console.error("Error fetching company logo:", error);
      } finally {
        setLogoLoading(false);
      }
    };

    fetchCompanyLogo();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Nav />
      <main className="pb-6 flex-grow">
        {/* Header Section */}
        <div className='bg-[#010101] text-white text-center py-4 md:py-6 px-4 mb-6'>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between max-w-7xl mx-auto">
            {/* Logo Section - shown only on md screens and larger */}
          	<div className='flex justify-center md:justify-start mb-4 md:mb-0 pl-16'>
							{logoLoading ? (
								<div className='h-10 w-auto bg-gray-200 rounded animate-pulse'></div>
							) : companyLogo ? (
								<img
									src={companyLogo.logo}
									alt={companyLogo.name}
									className='h-20 w-auto max-w-[200px] object-contain'
								/>
							) : (
								<div className='text-2xl font-semibold'>
									KML
								</div>
							)}
						</div>


            {/* Text Section - centered on all screens */}
            <div className="flex flex-col text-center md:text-center md:flex-1">
              <h1 className="text-5xl md:text-3xl lg:text-4xl font-semibold mb-2">
                Digital Operations Excellence
              </h1>
              <h2 className="text-lg md:text-2xl font-semibold mb-2">
                Skill Development Platform
              </h2>
              </div>

            {/* Empty space for balance - hidden on mobile */}
            <div className="hidden md:block w-64"></div>
          </div>
        </div>

        {/* Tiles Section - responsive grid with proper spacing */}
        <div className="px-4 sm:px-6 lg:px-8 xl:px-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 w-full max-w-[1800px] mx-auto">
            {tiles.map((tile) => (
              <Tile
                key={tile.title}
                title={tile.title}
                links={tile.links}
                icon={tile.icon}
                iconBgColor={tile.iconBgColor}
                iconColor={tile.iconColor}
                borderTopColor={tile.borderTopColor}/>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;