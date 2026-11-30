import { createContext, useContext, useState } from 'react';

export const DEMO_PROFILES = [
  {
    key: 'HOLDING_ADMIN',
    fullName: 'Trương Chí Trung',
    roleLabel: 'ECOF Holding Admin',
    careerLevel: 'Area Development Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 0,
    equityPct: 60,
  },
  {
    key: 'STORE_MP',
    fullName: 'Nguyễn Hoàng Nam',
    roleLabel: 'Store Managing Partner',
    careerLevel: 'Store Managing Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 8000000,
    equityPct: 20,
  },
  {
    key: 'BARISTA_PARTNER',
    fullName: 'Trần Nhật Minh',
    roleLabel: 'Barista Partner',
    careerLevel: 'Barista Partner',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 6000000,
    equityPct: 15,
  },
];

const RoleDemoContext = createContext(null);

export function RoleDemoProvider({ children }) {
  const [activeKey, setActiveKey] = useState('HOLDING_ADMIN');
  const activeProfile = DEMO_PROFILES.find((p) => p.key === activeKey) || DEMO_PROFILES[0];

  return (
    <RoleDemoContext.Provider value={{ activeKey, setActiveKey, activeProfile, profiles: DEMO_PROFILES }}>
      {children}
    </RoleDemoContext.Provider>
  );
}

export function useRoleDemo() {
  return useContext(RoleDemoContext);
}
