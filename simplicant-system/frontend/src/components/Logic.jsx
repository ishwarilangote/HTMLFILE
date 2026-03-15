import React, { useState } from 'react';
import { Lock, User, Stethoscope, ShieldCheck } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [role, setRole] = useState('Staff'); // Staff or Doctor

  return (
    <div className="h-screen w-full bg-[#050505] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#111] border border-white/10 rounded-[2rem] p-10 shadow-2xl relative overflow-hidden">
        
        {/* Aesthetic Background Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 blur-[80px] rounded-full"></div>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2 uppercase italic">
            Simplicant <span className="text-blue-500">OS</span>
          </h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] font-bold">Authorized Personnel Only</p>
        </div>

        {/* Role Selector (Tactical Switch) */}
        <div className="flex bg-white/5 p-1 rounded-2xl mb-8 border border-white/5">
          <button 
            onClick={() => setRole('Staff')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${role === 'Staff' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <ShieldCheck size={16} /> STAFF
          </button>
          <button 
            onClick={() => setRole('Doctor')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${role === 'Doctor' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Stethoscope size={16} /> DOCTOR
          </button>
        </div>

        <form className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-4 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder={`${role} ID / Username`} 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all placeholder:text-slate-600" 
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-slate-500" size={18} />
            <input 
              type="password" 
              placeholder="Access Key" 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all placeholder:text-slate-600" 
            />
          </div>

          <button 
            type="button"
            onClick={() => onLogin(role)}
            className="w-full bg-white text-black font-black py-4 rounded-2xl mt-4 hover:bg-blue-500 hover:text-white transition-all uppercase tracking-widest text-xs"
          >
            Initialize Session
          </button>
        </form>

        <p className="text-center text-[10px] text-slate-600 mt-8 uppercase font-bold tracking-widest">
          Secure Terminal v4.0.2
        </p>
      </div>
    </div>
  );
};

export default Login;