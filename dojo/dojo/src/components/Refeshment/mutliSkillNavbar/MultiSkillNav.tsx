import { Link, useLocation } from "react-router-dom";
import { FaUserCheck, FaCalendarAlt,  } from "react-icons/fa";

const MultiSkillNav = () => {
  const location = useLocation();

  const navItems = [
    { name: "Refresher Training", path: "/refreshment", icon: <FaUserCheck className="mr-2" /> },
    { name: "Refresher Training Scheduling", path: "/rescheduling", icon: <FaCalendarAlt className="mr-2" /> },
    
  ];

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className=" mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-end items-center h-16">
          
          {/* Title section */}
          
          {/* Navigation links */}
          <div className="flex items-center space-x-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                  }`}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MultiSkillNav;
