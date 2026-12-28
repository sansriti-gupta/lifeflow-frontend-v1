import { createContext, useContext, useEffect, useState } from 'react';
import { getData, setData } from '../utils/storage.js';

const AuthContext = createContext(null);

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const API_URL = `${BASE_URL}/api`;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const session = JSON.parse(localStorage.getItem('session') || 'null');
      return session?.loggedIn ? session : null;
    } catch {
      return null;
    }
  });

  // ==========================================
  // SAVE SESSION
  // ==========================================

  useEffect(() => {
    if (user) {
      localStorage.setItem('session', JSON.stringify(user));
    } else {
      localStorage.removeItem('session');
    }
  }, [user]);

  // ==========================================
  // CONNECT BACKEND USER WITH FRONTEND DATA
  // ==========================================

  const syncUserToLocalStorage = (backendUser) => {
    if (!backendUser) return;

    // ================= DONOR =================
    if (backendUser.role === 'donor') {
      const donors = getData('donors');
      const existingIndex = donors.findIndex(
        (d) => d.email?.toLowerCase() === backendUser.email?.toLowerCase()
      );

      if (existingIndex !== -1) {
        donors[existingIndex] = {
          ...donors[existingIndex],
          donorId: donors[existingIndex].donorId || backendUser.entityId,
          fullName: donors[existingIndex].fullName || backendUser.name,
          email: backendUser.email,
          password: donors[existingIndex].password || '',
          status: donors[existingIndex].status || backendUser.status
        };
      } else {
        donors.push({
          donorId: backendUser.entityId,
          fullName: backendUser.name,
          fatherName: '',
          gender: '',
          dob: '',
          age: 0,
          bloodGroup: '',
          weight: 0,
          mobile: '',
          email: backendUser.email,
          address: '',
          city: '',
          state: '',
          pincode: '',
          lastDonation: null,
          password: '',
          status: backendUser.status,
          registeredAt: new Date().toISOString()
        });
      }

      setData('donors', donors);
    }

    // ================= HOSPITAL =================
    if (backendUser.role === 'hospital') {
      const hospitals = getData('hospitals');
      const existingIndex = hospitals.findIndex(
        (h) => h.email?.toLowerCase() === backendUser.email?.toLowerCase()
      );

      if (existingIndex !== -1) {
        hospitals[existingIndex] = {
          ...hospitals[existingIndex],
          hospitalId: hospitals[existingIndex].hospitalId || backendUser.entityId,
          hospitalName: hospitals[existingIndex].hospitalName || backendUser.name,
          email: backendUser.email,
          status: hospitals[existingIndex].status || backendUser.status
        };
      } else {
        hospitals.push({
          hospitalId: backendUser.entityId,
          hospitalName: backendUser.name,
          registrationNumber: '',
          contactPerson: '',
          phone: '',
          email: backendUser.email,
          address: '',
          city: '',
          state: '',
          pincode: '',
          password: '',
          status: backendUser.status,
          registeredAt: new Date().toISOString()
        });
      }

      setData('hospitals', hospitals);
    }
  };

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (email, password, role) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          role
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Login failed'
        };
      }

      if (role && data.user.role !== role) {
        return {
          success: false,
          message: `This account is registered as ${data.user.role}. Please select the correct role.`
        };
      }

      const session = {
        loggedIn: true,
        token: data.token,
        role: data.user.role,
        userId: data.user.id,
        name: data.user.name,
        email: data.user.email,
        status: data.user.status,
        entityId: data.user.entityId,
        loginTime: new Date().toISOString()
      };

      syncUserToLocalStorage(data.user);

      localStorage.setItem('token', data.token);
      localStorage.setItem('lifeflow_token', data.token);

      setUser(session);

      console.log('LifeFlow Login Success:', session);

      return {
        success: true,
        user: session
      };
    } catch (error) {
      console.error('Login Error:', error);
      return {
        success: false,
        message: 'Cannot connect to LifeFlow backend. Please make sure backend server is running.'
      };
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoggedIn: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}