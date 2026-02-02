import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import PrizeSettings from '../components/PrizeSettings';
import ParticipantSettings from '../components/ParticipantSettings';

const SettingsPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-800 border-l-4 border-blue-600 pl-4">系统配置</h1>
      </div>
      <PrizeSettings />
      <ParticipantSettings />
    </div>
  );
};

export default SettingsPage;