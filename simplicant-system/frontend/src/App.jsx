import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import axios from 'axios';
import { 
  MapPin, Activity, ArrowLeft, ShieldCheck, LogOut, 
  User, Phone, ClipboardList, Stethoscope, 
  Lock, Check, PlusCircle, ChevronRight, Plus, Minus
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// --- CONFIG & ASSETS ---
const hospitalIcon = new L.Icon({ 
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png', 
  iconSize: [30, 30] 
});

function MapMover({ center }) {
  const map = useMap();
  map.setView(center, 13, { animate: true });
  return null;
}

export default function App() {
  // Navigation State: 'MAP', 'LOGIN', 'RESERVE', 'STAFF_DASH', 'DOCTOR_DASH'
  const [view, setView] = useState('MAP'); 
  const [loginRole, setLoginRole] = useState('Staff');
  const [hospitals, setHospitals] = useState([]);
  const [activeLoc, setActiveLoc] = useState([20.9320, 77.7523]); 
  const [selectedHospital, setSelectedHospital] = useState(null);

  // --- STAFF STATE ---
  const [activeWard, setActiveWard] = useState('General');
  const [isAdmitting, setIsAdmitting] = useState(false);
  const [targetBedId, setTargetBedId] = useState(null);
  const [admissionForm, setAdmissionForm] = useState({ name: "" });
  const [newCapacityInput, setNewCapacityInput] = useState(40);
  const [beds, setBeds] = useState({
    General: Array.from({ length: 40 }, (_, i) => ({ id: i + 1, state: 'available', patient: null })),
    ICU: Array.from({ length: 15 }, (_, i) => ({ id: i + 101, state: 'available', patient: null })),
    Emergency: Array.from({ length: 15 }, (_, i) => ({ id: i + 201, state: 'available', patient: null })),
  });

  // --- DOCTOR STATE ---
  const [queue, setQueue] = useState([
    { id: 101, name: "Rajesh Kumar", symptoms: "Severe Chest Pain", urgency: "High" },
    { id: 102, name: "Sunita Deshmukh", symptoms: "High Fever", urgency: "Medium" }
  ]);
  const [activePatient, setActivePatient] = useState(queue[0]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/hospitals').then(res => setHospitals(res.data)).catch(() => {});
  }, []);

  // --- HANDLERS: STAFF ---
  const updateCapacity = () => {
    const target = parseInt(newCapacityInput);
    const current = [...beds[activeWard]];
    if (target > current.length) {
        const startId = activeWard === 'General' ? 1 : activeWard === 'ICU' ? 101 : 201;
        const extra = Array.from({ length: target - current.length }, (_, i) => ({
            id: startId + current.length + i, state: 'available', patient: null
        }));
        setBeds({ ...beds, [activeWard]: [...current, ...extra] });
    } else {
        setBeds({ ...beds, [activeWard]: current.slice(0, target) });
    }
  };

  const handleBedClick = (id) => {
    const current = [...beds[activeWard]];
    const idx = current.findIndex(b => b.id === id);
    if (current[idx].state === 'available') { setTargetBedId(id); setIsAdmitting(true); }
    else if (current[idx].state === 'occupied') { if (window.confirm("Discharge Patient?")) current[idx].state = 'cleaning'; }
    else current[idx].state = 'available';
    setBeds({ ...beds, [activeWard]: current });
  };

  // --- VIEW: STAFF DASHBOARD ---
  if (view === 'STAFF_DASH') {
    return (
      <div className="h-screen w-full bg-slate-50 text-slate-900 flex flex-col font-sans">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('MAP')} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
            <div className="flex items-center gap-2 text-blue-600 font-bold"><ShieldCheck size={20} /> <span>Staff Command</span></div>
          </div>
          <button onClick={() => setView('MAP')} className="text-slate-400 hover:text-red-600 transition-colors"><LogOut size={20}/></button>
        </header>
        <div className="flex-1 flex overflow-hidden">
          <aside className="w-64 bg-white border-r border-slate-200 p-8 space-y-3">
            {['General', 'ICU', 'Emergency'].map(w => (
              <button key={w} onClick={() => { setActiveWard(w); setNewCapacityInput(beds[w].length); }} className={`w-full text-left p-4 rounded-xl text-sm font-bold transition-all ${activeWard === w ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>{w} Ward</button>
            ))}
          </aside>
          <section className="flex-1 p-12 overflow-y-auto relative">
            <div className="absolute top-8 right-12 flex items-center bg-white border border-slate-200 p-2 rounded-2xl shadow-xl z-10 gap-3">
              <div className="flex items-center bg-slate-50 rounded-xl px-2">
                <button onClick={() => setNewCapacityInput(Math.max(1, newCapacityInput - 1))} className="p-2 text-slate-400"><Minus size={14}/></button>
                <input type="number" value={newCapacityInput} onChange={(e) => setNewCapacityInput(parseInt(e.target.value))} className="w-12 bg-transparent text-center font-bold text-sm outline-none" />
                <button onClick={() => setNewCapacityInput(newCapacityInput + 1)} className="p-2 text-slate-400"><Plus size={14}/></button>
              </div>
              <button onClick={updateCapacity} className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 active:scale-90 transition-transform"><Check size={16}/></button>
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-10">{activeWard} Ward <span className="text-slate-300 font-light text-lg">Registry</span></h2>
            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-3">
              {beds[activeWard].map(b => (
                <div key={b.id} onClick={() => handleBedClick(b.id)} className={`aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer shadow-sm border-2 transition-all p-2 text-center ${b.state === 'available' ? 'bg-white border-emerald-100 text-emerald-600' : b.state === 'occupied' ? 'bg-rose-500 border-rose-400 text-white' : 'bg-amber-400 border-amber-300 text-white'}`}>
                  <span className="text-[9px] font-black opacity-30 mb-1">{b.id}</span>
                  <span className="text-[10px] font-bold leading-tight uppercase truncate w-full">{b.patient || b.state}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
        {isAdmitting && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100]">
            <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-sm w-full">
              <h3 className="text-xl font-bold mb-8 text-slate-800 flex items-center gap-3"><PlusCircle className="text-blue-600"/> Admit to #{targetBedId}</h3>
              <input type="text" placeholder="Patient Name" value={admissionForm.name} onChange={(e) => setAdmissionForm({name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 text-sm mb-6 outline-none focus:border-blue-500" />
              <div className="flex gap-4">
                <button onClick={() => setIsAdmitting(false)} className="flex-1 py-4 text-slate-400 font-bold">Cancel</button>
                <button onClick={() => {
                  const current = [...beds[activeWard]];
                  const idx = current.findIndex(b => b.id === targetBedId);
                  current[idx].state = 'occupied'; current[idx].patient = admissionForm.name;
                  setBeds({...beds, [activeWard]: current}); setIsAdmitting(false); setAdmissionForm({name: ""});
                }} className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg">Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- VIEW: DOCTOR DASHBOARD ---
  if (view === 'DOCTOR_DASH') {
    return (
      <div className="h-screen w-full bg-slate-50 text-slate-900 flex flex-col font-sans">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('MAP')} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
            <div className="flex items-center gap-2 text-rose-600 font-bold"><Stethoscope size={24} /> <span>Doctor's Triage</span></div>
          </div>
          <button onClick={() => setView('MAP')} className="text-slate-400 hover:text-red-600 transition-colors"><LogOut size={20}/></button>
        </header>
        <main className="flex-1 flex max-w-6xl mx-auto w-full p-10 gap-10">
          <div className="w-1/3 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 font-bold text-xs uppercase text-slate-400">Waiting List</div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {queue.map(p => (
                <div key={p.id} onClick={() => setActivePatient(p)} className={`p-4 rounded-2xl border transition-all cursor-pointer ${activePatient?.id === p.id ? 'border-rose-500 bg-rose-50' : 'border-slate-100'}`}>
                  <p className="font-bold text-sm">{p.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">{p.urgency} Priority</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 bg-white p-12 rounded-[3rem] border border-slate-200 shadow-xl flex flex-col justify-center text-center">
            {activePatient ? (
              <>
                <h2 className="text-5xl font-black text-slate-800 mb-4 tracking-tighter">{activePatient.name}</h2>
                <p className="text-xl text-slate-500 italic mb-12">"{activePatient.symptoms}"</p>
                <div className="flex gap-4 max-w-md mx-auto w-full">
                  <button onClick={() => setQueue(queue.slice(1))} className="flex-1 bg-blue-600 text-white py-5 rounded-2xl font-bold shadow-lg">Admit</button>
                  <button onClick={() => { const next = queue.slice(1); setQueue(next); setActivePatient(next[0] || null); }} className="flex-1 bg-slate-100 text-slate-600 py-5 rounded-2xl font-bold">Call Next</button>
                </div>
              </>
            ) : <div className="text-slate-300 font-bold uppercase tracking-widest">Queue Clear</div>}
          </div>
        </main>
      </div>
    );
  }

  // --- VIEW: LOGIN (RESTORED FIELDS) ---
  if (view === 'LOGIN') {
    return (
      <div className="h-screen w-full bg-slate-50 flex items-center justify-center p-6 text-slate-900">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl text-center">
          <button onClick={() => setView('MAP')} className="text-slate-400 text-xs mb-8 flex items-center gap-1 hover:text-blue-600"><ArrowLeft size={14} /> Back</button>
          <h2 className="text-3xl font-black mb-8 tracking-tighter uppercase italic">Secure <span className="text-blue-600">Access</span></h2>
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-10">
            {['Staff', 'Doctor'].map(role => (
              <button key={role} onClick={() => setLoginRole(role)} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${loginRole === role ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400'}`}>{role.toUpperCase()}</button>
            ))}
          </div>
          <div className="space-y-4 mb-8">
            <input type="text" placeholder="Access ID" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-5 px-8 text-sm outline-none focus:border-blue-500" />
            <input type="password" placeholder="Passkey" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-5 px-8 text-sm outline-none focus:border-blue-500" />
          </div>
          <button onClick={() => setView(loginRole === 'Doctor' ? 'DOCTOR_DASH' : 'STAFF_DASH')} className="w-full bg-blue-600 text-white font-black py-5 rounded-2xl text-[10px] tracking-widest uppercase hover:bg-blue-700 shadow-xl transition-all">Launch Dashboard</button>
        </div>
      </div>
    );
  }

  // --- VIEW: PATIENT REGISTRATION ---
  if (view === 'RESERVE') {
    return (
      <div className="h-screen w-full bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl">
          <button onClick={() => setView('MAP')} className="text-blue-500 text-xs font-bold mb-10 flex items-center gap-2 uppercase tracking-widest"><ArrowLeft size={14} /> Back to Map</button>
          <h2 className="text-3xl font-black text-slate-800 mb-2">Reserve Spot</h2>
          <p className="text-slate-400 text-sm mb-10">Applying for <span className="text-blue-600 font-bold">{selectedHospital?.h_name}</span></p>
          <div className="space-y-4">
            <div className="relative"><User className="absolute left-4 top-4 text-slate-300" size={18} /><input type="text" placeholder="Full Patient Name" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 text-sm outline-none focus:border-blue-500" /></div>
            <div className="relative"><Phone className="absolute left-4 top-4 text-slate-300" size={18} /><input type="tel" placeholder="Contact Phone" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 text-sm outline-none focus:border-blue-500" /></div>
            <div className="relative"><ClipboardList className="absolute left-4 top-4 text-slate-300" size={18} /><textarea placeholder="Symptoms" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 text-sm outline-none h-28 focus:border-blue-500" /></div>
            <button onClick={() => { alert("Reservation Saved."); setView('MAP'); }} className="w-full bg-blue-600 text-white font-black py-5 rounded-[1.8rem] mt-6 shadow-xl uppercase tracking-widest text-xs">Confirm Position</button>
          </div>
        </div>
      </div>
    );
  }

  // --- DEFAULT VIEW: MAP ---
  return (
    <div className="h-screen w-full flex flex-col bg-white text-slate-900 font-sans">
      <header className="h-16 border-b border-slate-100 flex items-center px-8 justify-between shadow-sm">
        <div className="flex items-center gap-2 text-blue-600 font-bold"><Activity size={24} /> SIMPLICANT</div>
        <button onClick={() => setView('LOGIN')} className="text-[10px] font-black text-blue-600 border border-blue-100 px-6 py-2.5 rounded-full hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest">Portal Access</button>
      </header>
      <main className="flex-1 flex overflow-hidden">
        <div className="w-1/2 h-full"><MapContainer center={activeLoc} zoom={13} className="h-full w-full"><MapMover center={activeLoc} /><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {hospitals.map(h => (<Marker key={h.h_id} position={[h.lat, h.lng]} icon={hospitalIcon} eventHandlers={{ click: () => { setActiveLoc([h.lat, h.lng]); setSelectedHospital(h); } }} />))}
        </MapContainer></div>
        <div className="w-1/2 p-12 bg-slate-50 overflow-y-auto space-y-5">
          {selectedHospital ? (
            <div className="bg-white p-10 rounded-[3.5rem] border border-blue-200 shadow-2xl relative overflow-hidden">
              <button onClick={() => setSelectedHospital(null)} className="text-slate-400 text-[10px] font-bold mb-6 flex items-center gap-1 uppercase tracking-widest"><ArrowLeft size={10}/> All Facilities</button>
              <h2 className="text-4xl font-black text-slate-800 mb-2">{selectedHospital.h_name}</h2>
              <div className="grid grid-cols-2 gap-6 mb-10">
                <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100 text-center"><p className="text-[10px] font-black text-emerald-600 uppercase mb-2">Available Beds</p><p className="text-6xl font-black text-emerald-700">{selectedHospital.total_available_beds || 0}</p></div>
                <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100 text-center"><p className="text-[10px] font-black text-blue-600 uppercase mb-2">In Queue</p><p className="text-6xl font-black text-blue-700">12</p></div>
              </div>
              <button onClick={() => setView('RESERVE')} className="w-full bg-blue-600 text-white font-black py-6 rounded-[2rem] shadow-2xl hover:bg-blue-700 transition-all uppercase tracking-[0.2em] text-xs">RESERVE MY POSITION</button>
            </div>
          ) : (
            hospitals.map(h => (
              <div key={h.h_id} onClick={() => { setActiveLoc([h.lat, h.lng]); setSelectedHospital(h); }} className="bg-white p-8 rounded-[2rem] border border-slate-100 cursor-pointer hover:border-blue-300 hover:shadow-xl transition-all flex justify-between items-center group shadow-sm">
                <div><h3 className="font-black text-xl text-slate-800 group-hover:text-blue-600 transition-colors uppercase italic">{h.h_name}</h3><p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">{h.location}</p></div>
                <div className="text-right text-emerald-500 font-black tracking-tighter text-2xl uppercase italic">{h.total_available_beds || 0} Beds</div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}