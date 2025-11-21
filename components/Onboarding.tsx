import React, { useState, useEffect } from 'react';
import { Target, Weight, Calendar, Users, AlertCircle } from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: { name: string; email: string; avatar: string; googleId: string; age: string; weight: string }) => void;
  memberCount: number;
}

declare global {
  interface Window {
    google: any;
  }
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, memberCount }) => {
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [error, setError] = useState('');

  // Simple JWT decode function to avoid external dependencies
  const parseJwt = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  const handleCredentialResponse = (response: any) => {
    if (!age || !weight) {
      setError('Por favor, preencha sua idade e peso antes de conectar com o Google.');
      return;
    }

    const payload = parseJwt(response.credential);
    if (payload) {
      onComplete({
        name: payload.name,
        email: payload.email,
        avatar: payload.picture,
        googleId: payload.sub,
        age,
        weight
      });
    }
  };

  useEffect(() => {
    /* 
      IMPORTANT: Replace 'YOUR_GOOGLE_CLIENT_ID' with your actual Google Cloud Client ID.
      You can create one at https://console.cloud.google.com/apis/credentials 
    */
    const CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; 

    if (window.google && window.google.accounts) {
      try {
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: false,
        });
        
        // Delay render slightly to ensure div is ready
        setTimeout(() => {
          const buttonDiv = document.getElementById('googleBox');
          if (buttonDiv) {
            window.google.accounts.id.renderButton(
              buttonDiv,
              { 
                theme: 'filled_black', 
                size: 'large', 
                text: 'continue_with', 
                shape: 'pill',
                width: '280'
              }
            );
          }
        }, 100);
      } catch (e) {
        console.error("Google Auth Init Error", e);
      }
    }
  }, [age, weight]); // Re-run if these change to ensure callback has latest state closure, though logic handles it.

  return (
    <div className="h-full flex flex-col justify-center px-6 animate-in fade-in duration-500 bg-darker">
      <div className="mb-8 text-center">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
          <Target className="w-10 h-10 text-emerald-500" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Entrar no Desafio</h1>
        <p className="text-gray-400 text-sm max-w-[280px] mx-auto">
          {memberCount > 0 
            ? `Junte-se a ${memberCount} outros participantes no grupo de desafio Zero Açúcar.`
            : 'Seja o primeiro a iniciar o grupo de desafio Zero Açúcar.'}
        </p>
        
        {memberCount > 0 && (
          <div className="flex items-center justify-center gap-2 mt-4 bg-card/50 py-2 px-4 rounded-full border border-white/5 w-fit mx-auto">
            <Users className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-medium text-emerald-300">{memberCount} membros ativos</span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-emerald-400 ml-1 uppercase tracking-wide">Idade</label>
            <div className="relative">
              <div className="absolute left-4 top-3.5 text-emerald-500/50">
                <Calendar className="w-5 h-5" />
              </div>
              <input
                required
                type="number"
                value={age}
                onChange={(e) => { setAge(e.target.value); setError(''); }}
                placeholder="Anos"
                className="w-full bg-card border border-white/10 text-white pl-12 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-gray-600 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-emerald-400 ml-1 uppercase tracking-wide">Peso (kg)</label>
            <div className="relative">
              <div className="absolute left-4 top-3.5 text-emerald-500/50">
                <Weight className="w-5 h-5" />
              </div>
              <input
                required
                type="number"
                value={weight}
                onChange={(e) => { setWeight(e.target.value); setError(''); }}
                placeholder="Kg"
                className="w-full bg-card border border-white/10 text-white pl-12 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-gray-600 transition-all"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <div className="pt-6 flex flex-col items-center gap-4">
          <div className={`transition-opacity duration-300 ${age && weight ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
             <div id="googleBox" className="h-[44px] min-w-[220px] flex justify-center"></div>
          </div>
          
          {(!age || !weight) && (
             <p className="text-xs text-gray-500">Preencha idade e peso para habilitar o login.</p>
          )}

          <p className="text-center text-[10px] text-gray-600 max-w-[250px]">
            Ao continuar, você usa sua conta Google para criar seu perfil no ranking.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;