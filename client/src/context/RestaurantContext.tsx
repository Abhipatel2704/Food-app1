import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface RestaurantContextType {
  currentRestaurantId: string | null;
  setCurrentRestaurantId: (id: string | null) => void;
  getRestaurantId: () => string | null;
  clearRestaurantId: () => void;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

export const useRestaurantContext = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurantContext must be used within a RestaurantProvider');
  }
  return context;
};

interface RestaurantProviderProps {
  children: ReactNode;
}

export const RestaurantProvider: React.FC<RestaurantProviderProps> = ({ children }) => {
  const [currentRestaurantId, setCurrentRestaurantIdState] = useState<string | null>(null);

  // Initialize restaurant ID from storage on mount
  useEffect(() => {
    const storedId = localStorage.getItem('selectedRestaurantId') || 
                     sessionStorage.getItem('currentRestaurantId');
    
    if (storedId && /^[0-9a-fA-F]{24}$/.test(storedId)) {
      setCurrentRestaurantIdState(storedId);
    }
  }, []);

  const setCurrentRestaurantId = (id: string | null) => {
    if (id && /^[0-9a-fA-F]{24}$/.test(id)) {
      setCurrentRestaurantIdState(id);
      localStorage.setItem('selectedRestaurantId', id);
      sessionStorage.setItem('currentRestaurantId', id);
      console.log('Restaurant ID set in context:', id);
    } else if (id === null) {
      setCurrentRestaurantIdState(null);
      localStorage.removeItem('selectedRestaurantId');
      sessionStorage.removeItem('currentRestaurantId');
      console.log('Restaurant ID cleared from context');
    } else {
      console.error('Invalid restaurant ID format:', id);
    }
  };

  const getRestaurantId = (): string | null => {
    // Priority order: context state, localStorage, sessionStorage
    if (currentRestaurantId && /^[0-9a-fA-F]{24}$/.test(currentRestaurantId)) {
      return currentRestaurantId;
    }

    const storedId = localStorage.getItem('selectedRestaurantId');
    if (storedId && /^[0-9a-fA-F]{24}$/.test(storedId)) {
      setCurrentRestaurantIdState(storedId);
      return storedId;
    }

    const sessionId = sessionStorage.getItem('currentRestaurantId');
    if (sessionId && /^[0-9a-fA-F]{24}$/.test(sessionId)) {
      setCurrentRestaurantIdState(sessionId);
      return sessionId;
    }

    return null;
  };

  const clearRestaurantId = () => {
    setCurrentRestaurantId(null);
  };

  return (
    <RestaurantContext.Provider
      value={{
        currentRestaurantId,
        setCurrentRestaurantId,
        getRestaurantId,
        clearRestaurantId,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};
