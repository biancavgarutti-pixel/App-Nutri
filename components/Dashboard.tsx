
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { CheckCircle, Circle, Trophy, Flame, Share2, Target, CalendarDays, LogOut } from 'lucide-react';

interface DashboardProps {
  currentUser: User;
  users: User[];
  startDate: string;
  groupName: string;
  onCheckIn: () => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser, users, startDate, groupName, onCheckIn, onLogout }) => {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [animating, setAnimating] = useState(false);
  const GOAL_DAYS = 30;

  // Calculate current day of challenge
  const start = new Date(startDate);
  const today = new Date();
  // Reset time parts for accurate day diff
  const startZero = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffTime = Math.abs(todayZero.getTime() - startZero.getTime());
  // Start at Day 0
  const dayOfChallenge = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  useEffect(() => {
    // Check if checked in today
    const last = new Date(currentUser.lastCheckIn || 0);
    const isToday = last.getDate() === today.getDate() && 
                    last.getMonth() === today.getMonth() && 
                    last.getFullYear() === today.getFullYear();
    setIsCheckedIn(isToday);
  }, [currentUser.lastCheckIn]);

  const handleCheckIn = () => {
    if (isCheckedIn) return;
    setAnimating(true);
    setTimeout(() => {
      onCheckIn();
      setIsCheckedIn(true);
      setAnimating(false);
    }, 800);
  };

  const sortedUsers = [...users].sort((a, b) => b.streak - a.streak);
  const progressPercentage = Math.min((currentUser.streak / GOAL_DAYS) * 100, 100);

  return (
    <div className="flex flex-col space-y-6 pb-24 h-full overflow-y-auto custom-scrollbar">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-emerald-900 to-card p-6 rounded-3xl shadow-2xl border border-emerald-500/20 overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Olá, {currentUser.name}</h1>
            <p className="text-emerald-400 text-xs font-medium mt-1 uppercase tracking-wider flex items-center gap-1">
              <CalendarDays className="w-3 h-3"/> Dia {dayOfChallenge} do Desafio
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm border border-emerald-500/30">
              <Flame className="w-6 h-6 text-orange-500 fill-orange-500 animate-pulse" />
              <span className="text-2xl font-bold text-white">{currentUser.streak}</span>
              <span className="text-xs text-gray-400">DIAS</span>
            </div>
             <button 
              onClick={onLogout}
              className="p-2 bg-black/30 rounded-full text-gray-400 hover:text-white hover:bg-black/50 transition-colors border border-transparent hover:border-white/10"
              title="Trocar Usuário"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 30 Day Goal Progress */}
        <div className="mt-6 relative z-10">
          <div className="flex justify-between items-center mb-2 text-xs text-gray-300">
            <span className="flex items-center gap-1"><Target className="w-3 h-3 text-emerald-400"/> Meta: {GOAL_DAYS} dias</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-1000 ease-out relative"
              style={{ width: `${progressPercentage}%` }}
            >
               <div className="absolute top-0 right-0 bottom-0 w-[1px] bg-white/50 shadow-[0_0_10px_white]"></div>
            </div>
          </div>
          <p className="text-xs text-center mt-2 text-gray-400">
            Faltam <span className="text-white font-bold">{Math.max(0, GOAL_DAYS - currentUser.streak)}</span> dias para atingir a meta!
          </p>
        </div>

        {/* Check In Button */}
        <div className="mt-8 flex justify-center relative z-10">
          <button
            onClick={handleCheckIn}
            disabled={isCheckedIn}
            className={`group relative flex items-center justify-center w-full py-6 rounded-2xl transition-all duration-500 transform
              ${isCheckedIn 
                ? 'bg-emerald-500/20 cursor-default border-emerald-500/50' 
                : 'bg-white hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_30px_rgba(16,185,129,0.3)]'
              } border-2 ${isCheckedIn ? 'border-emerald-500' : 'border-transparent'}`}
          >
            <div className="flex items-center space-x-3">
              {isCheckedIn ? (
                <>
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <span className="text-xl font-bold text-emerald-400">Dia Concluído</span>
                </>
              ) : (
                <>
                  <Circle className={`w-8 h-8 text-emerald-600 ${animating ? 'animate-ping' : ''}`} />
                  <span className="text-xl font-bold text-slate-900">Não Comi Açúcar Hoje</span>
                </>
              )}
            </div>
            {animating && (
              <div className="absolute inset-0 rounded-2xl ring-4 ring-emerald-400 animate-ping"></div>
            )}
          </button>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-card rounded-3xl p-6 border border-white/5 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Ranking: {groupName || 'Geral'}
          </h2>
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <Share2 className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-4">
          {sortedUsers.length === 0 ? (
             <div className="text-center text-gray-500 py-4">
               Nenhum participante ainda.
             </div>
          ) : (
            sortedUsers.map((user, index) => (
              <div 
                key={user.id}
                className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                  user.id === currentUser.id 
                    ? 'bg-emerald-500/10 border border-emerald-500/30' 
                    : 'bg-darker border border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className={`absolute -top-1 -left-1 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold border-2 border-card
                      ${index === 0 ? 'bg-yellow-500 text-black' : 
                        index === 1 ? 'bg-gray-300 text-black' :
                        index === 2 ? 'bg-amber-600 text-white' : 'bg-slate-700 text-gray-400'}
                    `}>
                      {index + 1}
                    </div>
                    <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10" />
                  </div>
                  <div>
                    <p className={`font-bold ${user.id === currentUser.id ? 'text-emerald-400' : 'text-white'}`}>
                      {user.name} {user.id === currentUser.id && '(Você)'}
                    </p>
                    <div className="flex items-center text-xs text-gray-400 mt-0.5">
                      <span className={`w-2 h-2 rounded-full mr-2 ${new Date(user.lastCheckIn || 0).getDate() === new Date().getDate() ? 'bg-green-500' : 'bg-gray-600'}`}></span>
                      {new Date(user.lastCheckIn || 0).getDate() === new Date().getDate() ? 'Check-in feito' : 'Pendente'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-xl font-bold text-white">{user.streak}</span>
                  <span className="text-[10px] text-gray-500 uppercase font-medium tracking-wider">Dias</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
