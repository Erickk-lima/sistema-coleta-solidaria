import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './Components/ProtectedRoute';
import { Login } from './Pages/Login';
import { Cadastro } from './Pages/Cadastro';
import { MoradorDashboard } from './Pages/MoradorDashboard';
import { CatadorDashboard } from './Pages/CatadorDashboard';
import { EducacaoIA } from './Pages/EducacaoIA';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          <Route
            path="/morador"
            element={
              <ProtectedRoute perfisPermitidos={['MORADOR']}>
                <MoradorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/catador"
            element={
              <ProtectedRoute perfisPermitidos={['CATADOR']}>
                <CatadorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/educacao"
            element={
              <ProtectedRoute perfisPermitidos={['MORADOR', 'CATADOR']}>
                <EducacaoIA />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}