import React, { useEffect, useState } from 'react';
import Nav from '../HomeNav/nav';

type NotificationType = 'level' | 'challenge' | 'milestone';

interface Notification {
  id: number;
  message: string;
  timestamp: Date;
  isRead: boolean;
  type: NotificationType;
}

interface MilestoneAlert {
  id: number;
  level: {
    name: string;
  };
  milestone_date: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const AppNotification: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const milestonesResponse = await fetch(`${API_BASE_URL}/milestone/alerts/`);
        
        if (!milestonesResponse.ok) {
          throw new Error(`HTTP error! status: ${milestonesResponse.status}`);
        }

        const milestonesData: MilestoneAlert[] = await milestonesResponse.json();
        const processedNotifications = processBackendData(milestonesData);
        
        // Add system notifications (like challenges)
        const allNotifications: Notification[] = [
          ...processedNotifications,
          {
            id: Date.now(), // Use timestamp for unique ID
            message: 'New challenge available!',
            timestamp: new Date(),
            isRead: false,
            type: 'challenge'
          }
        ];
        
        setNotifications(allNotifications);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load notifications');
        console.error('Notification fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

const processBackendData = (data: any): Notification[] => {
  // Check if data is an array
  if (!Array.isArray(data)) {
    console.error('Expected array but got:', data);
    return []; // Return empty array as fallback
  }

  return data.map((item) => {
    return {
      id: item.id,
      message: `You have passed ${item.level?.name || 'unknown level'}!`, // Add null check
      timestamp: new Date(item.milestone_date || Date.now()), // Add fallback
      isRead: false,
      type: 'level'
    };
  });
};

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, isRead: true } : notification
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({
      ...notification,
      isRead: true
    })));
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <>
        <Nav />
        <div className="mt-16 flex justify-center items-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Nav />
        <div className="mt-16 max-w-7xl mx-auto p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      </>
    );
  }

  return (
    <>
      <Nav />
      <div className="mt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 bg-[#001740]">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Notifications</h2>
              {/* <button 
                onClick={markAllAsRead}
                className="px-3 py-1 text-sm text-blue-100 bg-blue-700 bg-opacity-50 rounded hover:bg-opacity-75 transition"
              >
                Mark all as read
              </button> */}
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  className={`p-6 transition-all duration-200 cursor-pointer ${
                    notification.isRead ? 'bg-white' : 'bg-blue-50'
                  } hover:bg-blue-100`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Notification: ${notification.message}`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full 
                      ${notification.type === 'level' ? 'bg-green-100 text-green-600' : 
                        notification.type === 'challenge' ? 'bg-purple-100 text-purple-600' : 
                        'bg-yellow-100 text-yellow-600'}`}
                    >
                      {notification.type === 'level' ? (
                        <span className="text-lg font-bold">✓</span>
                      ) : (
                        <span className="text-lg font-bold">!</span>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`text-lg font-semibold ${
                        notification.isRead ? 'text-gray-700' : 'text-gray-900'
                      }`}>
                        {notification.message}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(notification.timestamp)}
                      </p>
                    </div>
                    
                    {!notification.isRead && (
                      <span className="ml-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        New
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No notifications available
              </div>
            )}
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              View all notifications
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AppNotification;