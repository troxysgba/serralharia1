/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { 
  LayoutDashboard, 
  Settings, 
  History, 
  PlusCircle, 
  Hammer,
  Search,
  Bell,
  User
} from 'lucide-react';
import ProjectWizard from './components/ProjectWizard';
import BudgetHistory from './components/BudgetHistory';
import MaterialRegistration from './components/MaterialRegistration';

type AppTab = 'dashboard' | 'wizard' | 'history' | 'materials';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('wizard');

  const navItems = [
    { id: 'wizard', label: 'Novo Projeto', icon: PlusCircle },
    { id: 'history', label: 'Orçamentos', icon: History },
    { id: 'materials', label: 'Materiais', icon: Hammer },
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans selection:bg-gray-900 selection:text-white">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-gray-900 p-2 rounded-xl text-white">
              <Hammer className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">Serralheria Pro</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AppTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id 
                    ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' 
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900 leading-tight">Mestre Ferreiro</div>
              <div className="text-[10px] text-gray-500 font-mono">Premium Account</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Pesquisar projetos ou materiais..." 
                className="w-full bg-gray-50 border border-gray-100 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === 'wizard' && <ProjectWizard />}
          {activeTab === 'history' && <BudgetHistory />}
          {activeTab === 'materials' && <MaterialRegistration />}
          {activeTab === 'dashboard' && (
            <div className="p-10 flex flex-col items-center justify-center h-full text-center">
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl max-w-md">
                <LayoutDashboard className="w-12 h-12 text-gray-300 mx-auto mb-6" />
                <h2 className="text-xl font-bold mb-2">Painel de Controle</h2>
                <p className="text-gray-500 text-sm mb-6">
                  Em breve você poderá visualizar gráficos de consumo de materiais e lucros.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Média Mensal</span>
                    <span className="text-2xl font-mono font-bold">128m</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Projetos Ativos</span>
                    <span className="text-2xl font-mono font-bold">12</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden h-16 bg-white border-t border-gray-200 grid grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AppTab)}
                className={`flex flex-col items-center gap-1 transition-all ${
                  activeTab === item.id ? 'text-gray-900' : 'text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
