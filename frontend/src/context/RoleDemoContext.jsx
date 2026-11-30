import { createContext, useContext, useState } from 'react';

export const DEMO_PROFILES = [
  {
    key: 'HOLDING_ADMIN',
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
    fullName: 'Lê Ngọc Lan',
    roleLabel: 'Associate (Học việc)',
    careerLevel: 'Associate',
    storeCode: 'M1-HCM-001',
    baseSalaryVnd: 5000000,
    canApproveGovernance: false,
    canSignOffAcademy: false,
  },
];

const RoleDemoContext = createContext(null);

export function RoleDemoProvider({ children }) {
  const [activeKey, setActiveKey] = useState('HOLDING_ADMIN');
  const [activeStoreCode, setActiveStoreCode] = useState('M1-HCM-001');
  const activeProfile = DEMO_PROFILES.find((p) => p.key === activeKey) || DEMO_PROFILES[0];

  return (
    <RoleDemoContext.Provider
      value={{
        activeKey,
        setActiveKey,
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
