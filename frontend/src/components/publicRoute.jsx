import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContext } from '../context/appContext';

const PublicRoute = ({ children }) => {
  const { token,role } = useContext(AppContext);

  // 🛡️ अगर यूजर पहले से लॉगइन है (टोकन मौजूद है), 
  // तो उसे लैंडिंग, लॉगिन या रजिस्टर पर नहीं जाने देना है, सीधे डैशबोर्ड पर भेजो।
  if (token) {
        return <Navigate to={role === 'company' ? '/company-dashboard' : '/driver-dashboard'} replace />;
  }

  // अगर लॉगइन नहीं है, तभी वो इन पेजेस को देख सकता है
  return children;
};

export default PublicRoute;