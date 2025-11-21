import React, { useState, useEffect } from 'react';
import { LayoutDashboard, MessageSquare, Utensils } from 'lucide-react';
import { AppTab, AppState } from './types';
import { getStorageData, joinGroup, performCheckIn, addMessage, logout } from './services/storageService';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import Recipes from './components/Recipes';
import Onboarding from './components/Onboarding';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  // Initialize with data immediately to prevent flash and show correct member count
  const [appState, setAppState] = useState<AppState | null>(() => getStorageData());
  
  useEffect(() => {
    // Also re-fetch on mount just in case, though initial state handles most cases
    const data = getStorageData();
    setAppState(data);
  }, []);

  const handleOnboardingComplete = (data: { name: string; email: string; avatar: string; googleId: string; age: string; weight: string }) => {
    const newState = joinGroup({
      name: data.name,
      email: data.email,
      avatar: data.avatar,
      googleId: data.googleId,
      age: parseInt(data.age),
      weight: parseFloat(data.weight)
    });
    setAppState(newState);
  };

  const handleCheckIn = () => {
    if (!appState) return;
    const newState = performCheckIn(appState);
    setAppState(newState);
  };

  const handleSendMessage = (text: string) => {
    if (!appState) return;
    const newState = addMessage(appState, text);
    setAppState(newState);
  };

  const handleLogout = () => {
    if (!appState) return;
    const newState = logout(appState);
    setAppState(newState);
    setActiveTab(AppTab.DASHBOARD);
  };

  const renderContent = () => {
    // If state is loading or no current user, show onboarding
    if (!appState || !appState.currentUser) {
      return (
        <Onboarding 
          onComplete={handleOnboardingComplete} 
          memberCount={appState?.users?.length || 0}
        />
      );
    }

    switch (activeTab) {
      case AppTab.DASHBOARD:
        return (
          <Dashboard 
            currentUser={appState.currentUser} 
            users={appState.users} 
            startDate={appState.startDate}
            groupName={appState.groupName}
            onCheckIn={handleCheckIn} 
            onLogout={handleLogout}
          />
        );
      case AppTab.CHAT:
        return (
          <Chat 
            currentUser={appState.currentUser} 
            users={appState.users} 
            messages={appState.messages} 
            onSendMessage={handleSendMessage} 
          />
        );
      case AppTab.RECIPES:
        return <Recipes />;
      default:
        return (
           <Dashboard 
            currentUser={appState.currentUser} 
            users={appState.users} 
            startDate={appState.startDate}
            groupName={appState.groupName}
            onCheckIn={handleCheckIn} 
            onLogout={handleLogout}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-darker text-white font-sans selection:bg-emerald-500/30">
      <div className="max-w-md mx-auto h-full min-h-screen flex flex-col relative shadow-2xl bg-darker">
        
        {/* Main Content Area */}
        <main className="flex-1 p-4 overflow-hidden flex flex-col">
          {renderContent()}
        </main>

        {/* Bottom Navigation - Only show if user exists */}
        {appState?.currentUser && (
          <nav className="fixed bottom-0 w-full max-w-md bg-card/80 backdrop-blur-lg border-t border-white/5 pb-safe pt-2 px-6 z-50">
            <div className="flex justify-between items-center pb-4">
              <button
                onClick={() => setActiveTab(AppTab.DASHBOARD)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 ${
                  activeTab === AppTab.DASHBOARD ? 'text-emerald-400 scale-110' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <LayoutDashboard className={`w-6 h-6 ${activeTab === AppTab.DASHBOARD ? 'fill-emerald-500/20' : ''}`} />
                <span className="text-[10px] font-medium">Desafio</span>
              </button>

              <button
                onClick={() => setActiveTab(AppTab.RECIPES)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 ${
                  activeTab === AppTab.RECIPES ? 'text-emerald-400 scale-110' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Utensils className={`w-6 h-6 ${activeTab === AppTab.RECIPES ? 'fill-emerald-500/20' : ''}`} />
                <span className="text-[10px] font-medium">Receitas</span>
              </button>

              <button
                onClick={() => setActiveTab(AppTab.CHAT)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 ${
                  activeTab === AppTab.CHAT ? 'text-emerald-400 scale-110' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <div className="relative">
                   <MessageSquare className={`w-6 h-6 ${activeTab === AppTab.CHAT ? 'fill-emerald-500/20' : ''}`} />
                   {activeTab !== AppTab.CHAT && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-card"></span>}
                </div>
                <span className="text-[10px] font-medium">Squad</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};

export default App;