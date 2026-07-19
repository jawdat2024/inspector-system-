import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './store';
import Dashboard from './views/Dashboard';
import Login from './views/Login';
import NewInspection from './views/NewInspection';
import TodayInspections from './views/TodayInspections';
import History from './views/History';
import Analytics from './views/Analytics';
import ReportPage from './views/ReportPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, firebaseError } = useStore();
  const location = useLocation();
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans">
      {firebaseError && (
        <div className="bg-red-500/20 border-b border-red-500/30 text-red-400 px-4 py-3 flex items-center justify-between">
          <div className="text-sm">
            <span className="font-bold mr-2">Database Error:</span>
            {firebaseError}
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-xs bg-red-500/20 hover:bg-red-500/30 px-3 py-1.5 rounded transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/today" element={<PrivateRoute><TodayInspections /></PrivateRoute>} />
          <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
          <Route path="/inspection/new" element={<PrivateRoute><NewInspection /></PrivateRoute>} />
          <Route path="/report/:id" element={<PrivateRoute><ReportPage /></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
