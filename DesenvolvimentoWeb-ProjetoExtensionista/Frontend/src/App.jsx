import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './Components/ProtectedRoute';
import { Login } from './Pages/Login';
import { Cadastro } from './Pages/Cadastro';
import { MoradorPerfil } from './Pages/MoradorPerfil.jsx';
import { CatadorPerfil } from './Pages/CatadorPerfil.jsx';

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
                <MoradorPerfil />
              </ProtectedRoute>
            }
          />

          <Route
            path="/catador"
            element={
              <ProtectedRoute perfisPermitidos={['CATADOR']}>
                <CatadorPerfil />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}