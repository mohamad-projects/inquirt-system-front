import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Inquiry from './pages/Inquiry/Inquiry';

// مكون لحماية المسارات
const PrivateRoute = ({ children }) => {
  const user = localStorage.getItem('user'); 
  // إذا كان اليوزر موجود، اعرض الصفحة، وإلا وجهه لصفحة تسجيل الدخول
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* صفحة تسجيل الدخول متاحة للجميع */}
        <Route path="/login" element={<Login />} />

        {/* حماية لوحة التحكم: لا يمكن الدخول إلا بوجود يوزر */}
        <Route 
        
          path="/dashboard" 
          element={
            <PrivateRoute>
              <Dashboard />
              </PrivateRoute>
          } 
        />

        <Route path="/inquiry" element={<Inquiry />} />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;