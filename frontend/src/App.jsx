import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import AiCompanionPage from './pages/AiCompanionPage';
import PlannerPage from './pages/PlannerPage';
import PricingPage from './pages/PricingPage';
import DemandPage from './pages/DemandPage';
import SuppliersPage from './pages/SuppliersPage';
import CustomersPage from './pages/CustomersPage';
import MentorsPage from './pages/MentorsPage';
import SupportPage from './pages/SupportPage';
import AuthPage from './pages/AuthPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/ai-companion" element={<AiCompanionPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/demand" element={<DemandPage />} />
        <Route path="/suppliers" element={<SuppliersPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/mentors" element={<MentorsPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Routes>
    </Layout>
  );
}
