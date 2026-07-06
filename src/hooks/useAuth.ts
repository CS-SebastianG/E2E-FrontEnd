import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api.ts';
import type { User, LoginRequest, RegisterRequest, AuthResponse } from '../types/index.ts';

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const login = async (data: LoginRequest) => {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/login', data);
      const token = res.data.token;
      localStorage.setItem('token', token);
      
      const userRes = await api.get<User>('/users/me');
      setUser(userRes.data);
      localStorage.setItem('user', JSON.stringify(userRes.data));
      
      const role = userRes.data.role;
      navigate(role === 'PASSENGER' ? '/passenger' : '/driver');
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterRequest) => {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/register', data);
      const token = res.data.token;
      localStorage.setItem('token', token);
      
      const userRes = await api.get<User>('/users/me');
      setUser(userRes.data);
      localStorage.setItem('user', JSON.stringify(userRes.data));
      
      const role = userRes.data.role;
      navigate(role === 'PASSENGER' ? '/passenger' : '/driver');
    } catch (error) {
      console.error('Register failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return { user, loading, login, register, logout };
}