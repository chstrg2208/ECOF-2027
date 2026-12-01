import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RoleDemoProvider } from './context/RoleDemoContext';
import { EcofWorkspaceProvider } from './context/EcofWorkspaceContext';
import EcofShellLayout from './layouts/EcofShellLayout';
import OverviewDashboardPage from './pages/OverviewDashboardPage';
import PosAndSupplyPage from './pages/PosAndSupplyPage';
import PnlWaterfallPage from './pages/PnlWaterfallPage';
import OwnershipWalletPage from './pages/OwnershipWalletPage';
import AcademyAndCellPage from './pages/AcademyAndCellPage';
import GovernanceAndAiPage from './pages/GovernanceAndAiPage';
import OnboardingGuidePage from './pages/OnboardingGuidePage';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <RoleDemoProvider>
      <EcofWorkspaceProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<EcofShellLayout />}>
              <Route index element={<OverviewDashboardPage />} />
              <Route path="pos-supply" element={<PosAndSupplyPage />} />
              <Route path="pnl-waterfall" element={<PnlWaterfallPage />} />
              <Route path="ownership" element={<OwnershipWalletPage />} />
              <Route path="academy-cell" element={<AcademyAndCellPage />} />
              <Route path="governance-ai" element={<GovernanceAndAiPage />} />
              <Route path="guide" element={<OnboardingGuidePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </EcofWorkspaceProvider>
    </RoleDemoProvider>
  );
}
