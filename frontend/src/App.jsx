import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RoleDemoProvider } from './context/RoleDemoContext';
import EcofShellLayout from './layouts/EcofShellLayout';
import OverviewDashboardPage from './pages/OverviewDashboardPage';
import PnlWaterfallPage from './pages/PnlWaterfallPage';
import OwnershipWalletPage from './pages/OwnershipWalletPage';
import AcademyAndCellPage from './pages/AcademyAndCellPage';
import ModuleBlueprintsPage from './pages/ModuleBlueprintsPage';

export default function App() {
  return (
    <RoleDemoProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EcofShellLayout />}>
            <Route index element={<OverviewDashboardPage />} />
            <Route path="pnl-waterfall" element={<PnlWaterfallPage />} />
            <Route path="ownership" element={<OwnershipWalletPage />} />
            <Route path="academy-cell" element={<AcademyAndCellPage />} />
            <Route path="blueprints/pos-supply" element={<ModuleBlueprintsPage section="pos-supply" />} />
            <Route path="blueprints/governance" element={<ModuleBlueprintsPage section="governance" />} />
            <Route path="blueprints/ai-advisor" element={<ModuleBlueprintsPage section="ai-advisor" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RoleDemoProvider>
  );
}
