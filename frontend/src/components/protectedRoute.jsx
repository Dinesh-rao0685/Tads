import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  // अगर टोकन नहीं है, तो लॉगिन पर वापस भेजो
  if (!token) {
    return <Navigate to="/login" />;
  }

  // अगर गलत रोल वाला यूजर पेज खोलने की कोशिश करे (जैसे ड्राइवर कंपनी का पेज खोले)
  if (allowedRole && userRole !== allowedRole) {
    return <Navigate to={userRole === 'company' ? '/company-dashboard' : '/driver-dashboard'}/>;
  }

  return children;
};

export default ProtectedRoute;