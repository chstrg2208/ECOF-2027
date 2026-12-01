import { createContext, useContext, useState } from 'react';
import { getStoredJwt, loginWithCredentials, setStoredJwt } from '../services/ecofApi';

export const DEMO_PROFILES = [
  {
    key: 'HOLDING_ADMIN',
    email: 'admin@ecof.vn',
    fullName: 'Trương Chí Trung',
    roleLabel: 'ECOF Holding Admin',
    careerLevel: 'Area Development Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 0,
    canApproveGovernance: true,
    canSignOffAcademy: true,
  },
  {
    key: 'STORE_MP',
    email: 'mp.q1@ecof.vn',
    fullName: 'Nguyễn Hoàng Nam',
    roleLabel: 'Store Managing Partner',
    careerLevel: 'Store Managing Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 8000000,
    canApproveGovernance: false,
    canSignOffAcademy: true,
  },
  {
    key: 'BARISTA_PARTNER',
    email: 'minh.barista@ecof.vn',
    fullName: 'Trần Nhật Minh',
    roleLabel: 'Barista Partner',
    careerLevel: 'Barista Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 6000000,
    canApproveGovernance: false,
    canSignOffAcademy: false,
  },
  {
    key: 'ASSOCIATE',
    email: 'lan.associate@ecof.vn',
    fullName: 'Lê Ngọc Lan',
    roleLabel: 'Associate (Học việc)',
    careerLevel: 'Associate',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 5000000,
    canApproveGovernance: false,
    canSignOffAcademy: false,
  },
];

const AUTH_SESSION_KEY = 'ecof_2027_authed';

function getStoredAuthed() {
  try {
    return localStorage.getItem(AUTH_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function setStoredAuthed(value) {
  try {
    if (value) localStorage.setItem(AUTH_SESSION_KEY, 'true');
    else localStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage quota restrictions.
  }
}

const RoleDemoContext = createContext(null);

export function RoleDemoProvider({ children }) {
  const [activeKey, setActiveKey] = useState('HOLDING_ADMIN');
  const [activeStoreCode, setActiveStoreCode] = useState('M1-HCM-001');
  const [isAuthenticated, setIsAuthenticated] = useState(() => getStoredAuthed() || Boolean(getStoredJwt()));
  const [authMode, setAuthMode] = useState(() => (getStoredJwt() ? 'live-jwt' : 'demo-crm'));
  const activeProfile = DEMO_PROFILES.find((p) => p.key === activeKey) || DEMO_PROFILES[0];

  const quickSwitchRole = (roleKey) => {
    setStoredJwt('');
    setStoredAuthed(true);
    setIsAuthenticated(true);
    setAuthMode('demo-crm');
    setActiveKey(roleKey);
  };

  const loginByEmail = async (email, password) => {
    const res = await loginWithCredentials(email, password);
    if (!res.ok) return res;
    setStoredAuthed(true);
    setIsAuthenticated(true);
    setAuthMode(res.mode);
    setActiveKey(res.roleKey);
    return res;
  };

  const logout = () => {
    setStoredJwt('');
    setStoredAuthed(false);
    setIsAuthenticated(false);
    setAuthMode('demo-crm');
  };

  return (
    <RoleDemoContext.Provider
      value={{
        activeKey,
        setActiveKey: quickSwitchRole,
        quickSwitchRole,
        loginByEmail,
        logout,
        isAuthenticated,
        authMode,
        activeProfile,
        profiles: DEMO_PROFILES,
        activeStoreCode,
        setActiveStoreCode,
      }}
    >
      {children}
    </RoleDemoContext.Provider>
  );
}

export function useRoleDemo() {
  return useContext(RoleDemoContext);
}
