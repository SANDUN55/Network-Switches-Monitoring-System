import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Switches from './pages/Switches';
import Alerts from './pages/Alerts';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/switches" element={<Switches />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;