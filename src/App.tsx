import React, { useState } from 'react';
import { Activity, Shield, Search } from 'lucide-react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { WatermarkEmbedder } from './components/WatermarkEmbedder';
import { WatermarkDetector } from './components/WatermarkDetector';

type TabType = 'embed' | 'detect';

const AppContent: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('embed');

  const tabs = [
    {
      id: 'embed' as TabType,
      name: t('nav.embed'),
      icon: Shield,
      color: 'bg-green-600'
    },
    {
      id: 'detect' as TabType,
      name: t('nav.detect'),
      icon: Search,
      color: 'bg-purple-600'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'embed':
        return <WatermarkEmbedder />;
      case 'detect':
        return <WatermarkDetector />;
      default:
        return <WatermarkEmbedder />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-700 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">{t('header.title')}</h1>
                <p className="text-xs text-gray-500">{t('header.subtitle')}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' 
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Activity className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-gray-800">{t('header.title')}</span>
              </div>
              <p className="text-sm text-gray-600">
                {t('footer.description')}
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">{t('footer.features')}</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>{t('footer.feature1')}</li>
                <li>{t('footer.feature2')}</li>
                <li>{t('footer.feature3')}</li>
                <li>{t('footer.feature4')}</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">{t('footer.formats')}</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>{t('footer.format1')}</li>
                <li>{t('footer.format2')}</li>
                <li>{t('footer.format3')}</li>
                <li>{t('footer.format4')}</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-200 pt-6 mt-6">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <p>{t('footer.copyright')}</p>
              <p>{t('footer.slogan')}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;