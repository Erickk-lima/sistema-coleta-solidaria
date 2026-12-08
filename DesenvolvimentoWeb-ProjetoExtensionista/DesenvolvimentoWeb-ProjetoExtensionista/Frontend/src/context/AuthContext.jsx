import { createContext, useContext, useState } from 'react';
import { apiRequest } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'coleta_solidaria_token';
const USER_KEY = 'coleta_solidaria_usuario';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem(USER_KEY);
    return salvo ? JSON.parse(salvo) : null;
  });

  async function login(email, senha) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, senha }
    });

    setToken(data.token);
    setUsuario(data.usuario);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));

    return data.usuario;
  }

  async function cadastrar({ nome, email, senha, perfil }) {
    return apiRequest('/auth/cadastro', {
      method: 'POST',
      body: { nome, email, senha, perfil }
    });
  }

  function logout() {
    // RF03: descarta o token armazenado no cliente e limpa o estado do usuário
    setToken(null);
    setUsuario(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  const value = {
    token,
    usuario,
    estaAutenticado: Boolean(token && usuario),
    login,
    cadastrar,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}