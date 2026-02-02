import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'

import SettingsPage from './pages/SettingsPage';
import LotteryPage from './pages/LotteryPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<LotteryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </div>
  )
}

export default App