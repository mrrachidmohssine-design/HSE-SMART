
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  PlusCircle, 
  History, 
  Settings, 
  User,
  LogOut,
  ChevronRight,
  Menu,
  X,
  FileText,
  Share2,
  Trash2,
  Save,
  Camera,
  Search,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

import { 
  AuditStatus, 
  HSEAudit, 
  HSETemplate, 
  ComplianceType, 
  Severity,
  UserProfile 
} from './types';
import { PREDEFINED_TEMPLATES, getTemplateIcon } from './constants';
import { analyzeObservation } from './services/geminiService';

// Mock Data
const MOCK_USER: UserProfile = {
  id: 'u1',
  name: 'Jean Dupont',
  role: 'Responsable QHSE',
  company: 'Industries-Alpha Corp',
  email: 'jean.dupont@alpha.com'
};

const MOCK_STATS = [
  { name: 'Jan', conformity: 85 },
  { name: 'Féb', conformity: 78 },
  { name: 'Mar', conformity: 92 },
  { name: 'Avr', conformity: 88 },
];

const MOCK_PIE = [
  { name: 'Conforme', value: 45, color: '#22c55e' },
  { name: 'Non-Conforme', value: 12, color: '#ef4444' },
  { name: 'N/A', value: 5, color: '#94a3b8' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'audits' | 'new' | 'settings'>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedTemplate, setSelectedTemplate] = useState<HSETemplate | null>(null);
  const [currentAudit, setCurrentAudit] = useState<HSEAudit | null>(null);
  const [savedAudits, setSavedAudits] = useState<HSEAudit[]>([]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const startNewAudit = (template: HSETemplate) => {
    const newAudit: HSEAudit = {
      id: Math.random().toString(36).substr(2, 9),
      templateId: template.id,
      title: `${template.name} - ${new Date().toLocaleDateString()}`,
      site: 'Site Principal A',
      auditor: MOCK_USER.name,
      date: new Date().toISOString(),
      status: AuditStatus.DRAFT,
      score: 0,
      items: template.categories.flatMap(cat => 
        cat.items.map(itemLabel => ({
          id: Math.random().toString(36).substr(2, 9),
          category: cat.name,
          label: itemLabel,
          compliance: ComplianceType.NA,
          photos: []
        }))
      )
    };
    setCurrentAudit(newAudit);
    setSelectedTemplate(null);
    setActiveTab('new');
  };

  const handleAuditAction = (itemId: string, field: string, value: any) => {
    if (!currentAudit) return;
    setCurrentAudit({
      ...currentAudit,
      items: currentAudit.items.map(item => 
        item.id === itemId ? { ...item, [field]: value } : item
      )
    });
  };

  const saveAudit = () => {
    if (!currentAudit) return;
    const finalAudit = { ...currentAudit, status: AuditStatus.COMPLETED };
    setSavedAudits([finalAudit, ...savedAudits]);
    setCurrentAudit(null);
    setActiveTab('audits');
    alert("Audit sauvegardé avec succès ! Génération du rapport en cours...");
  };

  const SidebarItem = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => { setActiveTab(id); setSidebarOpen(false); }}
      className={`flex items-center space-x-3 w-full p-4 transition-colors ${
        activeTab === id ? 'bg-amber-500 text-white' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-semibold">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:relative z-50 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold">S</div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">HSE Smart</h1>
          </div>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="mt-4 flex flex-col h-[calc(100%-120px)]">
          <SidebarItem id="dashboard" label="Tableau de Bord" icon={LayoutDashboard} />
          <SidebarItem id="audits" label="Mes Audits" icon={History} />
          <SidebarItem id="new" label="Nouvel Audit" icon={PlusCircle} />
          <SidebarItem id="settings" label="Paramètres" icon={Settings} />

          <div className="mt-auto p-4 border-t border-slate-100">
            <div className="flex items-center space-x-3 p-2 bg-slate-50 rounded-xl mb-4">
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                <User size={20} />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{MOCK_USER.name}</p>
                <p className="text-xs text-slate-500 truncate">{MOCK_USER.role}</p>
              </div>
            </div>
            <button className="flex items-center space-x-2 text-red-500 hover:text-red-600 transition-colors w-full p-2">
              <LogOut size={18} />
              <span className="text-sm font-semibold">Déconnexion</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <h2 className="text-lg font-bold text-slate-800">
              {activeTab === 'dashboard' && 'Vue d\'ensemble'}
              {activeTab === 'audits' && 'Historique des Audits'}
              {activeTab === 'new' && 'Éditeur d\'Audit'}
              {activeTab === 'settings' && 'Configuration'}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${
              isOnline ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>{isOnline ? 'EN LIGNE' : 'HORS LIGNE'}</span>
            </div>
            <button className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
              <Search size={20} />
            </button>
          </div>
        </header>

        {/* Dynamic Views */}
        <div className="p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Audits Total', value: '24', icon: ClipboardList, color: 'blue' },
                  { label: 'Conformité', value: '88%', icon: CheckCircle2, color: 'green' },
                  { label: 'Actions en attente', value: '15', icon: AlertTriangle, color: 'amber' },
                  { label: 'Risques critiques', value: '3', icon: AlertTriangle, color: 'red' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-500`}>
                      <stat.icon size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                      <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold mb-6">Évolution de la Conformité</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={MOCK_STATS}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="conformity" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold mb-6">Répartition État</h3>
                  <div className="h-64 flex flex-col items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={MOCK_PIE}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {MOCK_PIE.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex space-x-4 mt-2">
                      {MOCK_PIE.map(item => (
                        <div key={item.name} className="flex items-center space-x-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-xs font-medium text-slate-500">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Audits Récents</h3>
                  <button onClick={() => setActiveTab('audits')} className="text-amber-600 text-sm font-bold hover:underline">Voir tout</button>
                </div>
                <div className="divide-y divide-slate-100">
                  {savedAudits.length > 0 ? savedAudits.slice(0, 3).map(audit => (
                    <div key={audit.id} className="p-4 hover:bg-slate-50 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                          <ClipboardList size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{audit.title}</p>
                          <p className="text-xs text-slate-500">{new Date(audit.date).toLocaleDateString()} • {audit.site}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">TERMINE</span>
                        <ChevronRight className="text-slate-300" size={16} />
                      </div>
                    </div>
                  )) : (
                    <div className="p-8 text-center text-slate-500 italic">Aucun audit récent.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audits' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Historique complet</h3>
                <button className="flex items-center space-x-2 bg-slate-100 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">
                  <FileText size={18} />
                  <span>Exporter Global PDF</span>
                </button>
              </div>

              {savedAudits.length === 0 ? (
                <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <History size={32} />
                  </div>
                  <h4 className="text-lg font-bold text-slate-800">Aucun audit trouvé</h4>
                  <p className="text-slate-500 max-w-xs mx-auto mb-6">Commencez votre premier audit terrain pour voir l'historique s'afficher ici.</p>
                  <button 
                    onClick={() => setActiveTab('new')}
                    className="bg-amber-500 text-white px-6 py-3 rounded-2xl font-bold hover:bg-amber-600 transition-shadow shadow-lg shadow-amber-200"
                  >
                    Nouveau Audit
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {savedAudits.map(audit => (
                    <div key={audit.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
                          <ClipboardList size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{audit.title}</h4>
                          <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                            <span className="font-medium">{audit.site}</span>
                            <span>•</span>
                            <span>Auditeur: {audit.auditor}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Share2 size={20} />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={20} />
                        </button>
                        <button className="bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold">Rapport</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'new' && !currentAudit && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-slate-800">Sélectionnez un Modèle</h3>
                <p className="text-slate-500">Choisissez le secteur d'activité pour pré-charger les critères HSE.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {PREDEFINED_TEMPLATES.map(tmpl => (
                  <button
                    key={tmpl.id}
                    onClick={() => startNewAudit(tmpl)}
                    className="group bg-white p-6 rounded-3xl shadow-sm border-2 border-transparent hover:border-amber-400 hover:shadow-xl transition-all text-left flex flex-col h-full"
                  >
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-50 group-hover:text-amber-500 transition-colors">
                      {getTemplateIcon(tmpl.icon)}
                    </div>
                    <h4 className="text-lg font-bold text-slate-800 mb-1">{tmpl.name}</h4>
                    <p className="text-sm text-slate-400 mb-6 font-medium uppercase tracking-wider">{tmpl.sector}</p>
                    
                    <div className="mt-auto flex items-center justify-between text-slate-400">
                      <span className="text-xs font-bold">{tmpl.categories.length} Catégories</span>
                      <ChevronRight size={18} />
                    </div>
                  </button>
                ))}

                {/* Custom Builder Button */}
                <button className="bg-slate-100 p-6 rounded-3xl border-2 border-dashed border-slate-300 hover:border-amber-400 hover:bg-amber-50 transition-all flex flex-col items-center justify-center text-slate-400 hover:text-amber-600 h-full min-h-[220px]">
                  <PlusCircle size={40} className="mb-4" />
                  <span className="text-lg font-bold">Créer un Modèle Personnalisé</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'new' && currentAudit && (
            <div className="space-y-6">
              {/* Sticky Controls */}
              <div className="sticky top-[73px] z-20 bg-slate-50/80 backdrop-blur px-4 py-4 -mx-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{currentAudit.title}</h3>
                  <p className="text-sm text-slate-500">Auditeur: {currentAudit.auditor} • {currentAudit.site}</p>
                </div>
                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button 
                    onClick={() => setCurrentAudit(null)}
                    className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold hover:bg-white transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={saveAudit}
                    className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-amber-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-amber-200 hover:bg-amber-600 transition-colors"
                  >
                    <Save size={18} />
                    <span>Enregistrer Audit</span>
                  </button>
                </div>
              </div>

              {/* Audit Items */}
              <div className="space-y-8 pb-20">
                {Array.from(new Set(currentAudit.items.map(i => i.category))).map(catName => (
                  <div key={catName} className="space-y-4">
                    <h4 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                      <div className="w-2 h-6 bg-amber-500 rounded-full" />
                      <span>{catName}</span>
                    </h4>

                    <div className="grid grid-cols-1 gap-4">
                      {currentAudit.items.filter(i => i.category === catName).map(item => (
                        <div key={item.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <span className="font-bold text-slate-700">{item.label}</span>
                            
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                              {[
                                { val: ComplianceType.OK, label: 'OK', color: 'bg-green-500', text: 'text-green-700' },
                                { val: ComplianceType.NC, label: 'NC', color: 'bg-red-500', text: 'text-red-700' },
                                { val: ComplianceType.NA, label: 'NA', color: 'bg-slate-400', text: 'text-slate-700' }
                              ].map(choice => (
                                <button
                                  key={choice.val}
                                  onClick={() => handleAuditAction(item.id, 'compliance', choice.val)}
                                  className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${
                                    item.compliance === choice.val 
                                    ? `${choice.color} text-white shadow-md scale-105` 
                                    : 'text-slate-400 hover:text-slate-600'
                                  }`}
                                >
                                  {choice.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Expansion for Non-Conformity */}
                          {(item.compliance === ComplianceType.NC) && (
                            <div className="space-y-4 mt-2 p-4 bg-red-50 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-bold text-red-700 uppercase mb-1 block">Gravité</label>
                                  <select 
                                    value={item.severity || Severity.LOW}
                                    onChange={(e) => handleAuditAction(item.id, 'severity', e.target.value)}
                                    className="w-full bg-white border border-red-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-400 outline-none"
                                  >
                                    <option value={Severity.LOW}>Faible</option>
                                    <option value={Severity.MEDIUM}>Moyenne</option>
                                    <option value={Severity.HIGH}>Haute</option>
                                    <option value={Severity.CRITICAL}>Critique</option>
                                  </select>
                                </div>
                                <div className="flex flex-col justify-end">
                                  <button className="flex items-center justify-center space-x-2 bg-white border border-red-200 p-2 rounded-lg text-red-600 font-bold text-xs hover:bg-red-100 transition-colors h-[38px]">
                                    <Camera size={16} />
                                    <span>Ajouter Photo</span>
                                  </button>
                                </div>
                              </div>
                              
                              <div>
                                <label className="text-xs font-bold text-red-700 uppercase mb-1 block">Observation Terrain</label>
                                <textarea 
                                  value={item.observation || ''}
                                  onChange={(e) => handleAuditAction(item.id, 'observation', e.target.value)}
                                  placeholder="Décrivez le défaut constaté..."
                                  className="w-full bg-white border border-red-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-400 outline-none min-h-[80px]"
                                />
                              </div>

                              <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg">
                                <div className="flex items-center space-x-2 text-red-600">
                                  <HelpCircle size={16} />
                                  <span className="text-[10px] font-bold uppercase">Assistance Intelligence Artificielle</span>
                                </div>
                                <button 
                                  onClick={async () => {
                                    if(!item.observation) return alert("Veuillez saisir une observation d'abord.");
                                    const analysis = await analyzeObservation(item);
                                    if(analysis) {
                                      handleAuditAction(item.id, 'correctiveAction', analysis.immediateAction);
                                      alert("Action suggérée : " + analysis.immediateAction);
                                    }
                                  }}
                                  className="text-[10px] bg-red-600 text-white px-2 py-1 rounded font-bold hover:bg-red-700 transition-colors"
                                >
                                  ANALYSER
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold mb-8">Paramètres de l'Application</h3>
              
              <div className="space-y-6">
                <section>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Profil</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Nom complet</label>
                      <input type="text" defaultValue={MOCK_USER.name} className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50" readOnly />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Entreprise</label>
                      <input type="text" defaultValue={MOCK_USER.company} className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50" readOnly />
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Fonctionnement Hors-Ligne</h4>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div>
                      <p className="text-sm font-bold">Synchronisation automatique</p>
                      <p className="text-xs text-slate-500">Envoie les audits dès qu'une connexion est détectée.</p>
                    </div>
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Stockage Local</h4>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div>
                      <p className="text-sm font-bold">Compression des photos</p>
                      <p className="text-xs text-slate-500">Optimise l'espace de stockage sur l'appareil.</p>
                    </div>
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </div>
                  </div>
                </section>

                <div className="pt-8 border-t border-slate-100 flex justify-end space-x-3">
                  <button className="px-6 py-2 border border-slate-200 rounded-xl text-sm font-bold">Réinitialiser</button>
                  <button className="px-6 py-2 bg-slate-800 text-white rounded-xl text-sm font-bold shadow-lg shadow-slate-200">Enregistrer</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Floating Action Button */}
      {activeTab !== 'new' && (
        <button 
          onClick={() => { setSelectedTemplate(null); setActiveTab('new'); }}
          className="fixed bottom-6 right-6 md:hidden w-16 h-16 bg-amber-500 text-white rounded-full shadow-2xl flex items-center justify-center z-40 animate-bounce"
        >
          <PlusCircle size={32} />
        </button>
      )}
    </div>
  );
};

export default App;
