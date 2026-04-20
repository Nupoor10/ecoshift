import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CategoriesPage from './pages/CategoriesPage'
import AuditPage from './pages/AuditPage'
import FixesPage from './pages/FixesPage'
import TrackPage from './pages/TrackPage'
import FoodMilesPage from './pages/FoodMilesPage'
import RewardsPage from './pages/RewardsPage'
import AuthPage from './pages/AuthPage'
import NearMePage from "./pages/NearMePage";
import ResultPage from "./pages/ResultPage";

export default function App() {
    return (
        <AppProvider>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/"        element={<HomePage />} />
                    <Route path="/fixes"   element={<FixesPage />} />
                    <Route path="/track"   element={<TrackPage />} />
                    <Route path="/food"    element={<FoodMilesPage />} />
                    <Route path="/rewards" element={<RewardsPage />} />
                    <Route path="/map" element={<NearMePage />} />
                </Route>
                <Route path="/categories"   element={<CategoriesPage />} />
                <Route path="/audit/:catId" element={<AuditPage />} />
                <Route path="/result/:catId" element={<ResultPage />} />
                <Route path="/auth"         element={<AuthPage />} />
                <Route path="*"             element={<Navigate to="/" replace />} />
            </Routes>
        </AppProvider>
    )
}