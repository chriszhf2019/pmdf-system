import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from 'antd';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ActivityPlanning from './pages/ActivityPlanning';
import ActivityExecutionPage from './pages/ActivityExecution';
import ActivityFeedback from './pages/ActivityFeedback';
import LeadManagement from './pages/LeadManagement';
import MainLayout from './components/MainLayout';

const { Content } = Layout;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Content>
        <Routes>
          <Route
            path="/login"
            element={!isAuthenticated ? <Login onLogin={() => setIsAuthenticated(true)} /> : <Navigate to="/" />}
          />
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/activities/planning"
            element={
              isAuthenticated ? (
                <MainLayout>
                  <ActivityPlanning />
                </MainLayout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/activities/execution"
            element={
              isAuthenticated ? (
                <MainLayout>
                  <ActivityExecutionPage />
                </MainLayout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/activities/feedback"
            element={
              isAuthenticated ? (
                <MainLayout>
                  <ActivityFeedback />
                </MainLayout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/leads"
            element={
              isAuthenticated ? (
                <MainLayout>
                  <LeadManagement />
                </MainLayout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </Content>
    </Layout>
  );
}

export default App;