/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { storage } from '../lib/storage';
import { Material, Budget, MaterialQuantity, ProjectDimension } from '../types';
import { Calculator, Ruler, Package, Save, CheckCircle2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-hot-toast';

export default function ProjectWizard() {
  const [step, setStep] = useState(1);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [project, setProject] = useState({
    name: '',
    width: 0,
    height: 0,
    spacing: 15, // spacing between bars in cm
    materialId: '',
    startDate: new Date().toISOString().split('T')[0],
    deliveryDate: ''
  });

  const [calculation, setCalculation] = useState<MaterialQuantity[]>([]);

  useEffect(() => {
    setMaterials(storage.getMaterials());
  }, []);

  const handleCalculate = () => {
    if (!project.width || !project.height || !project.materialId) {
      toast.error('Preencha as medidas e selecione o material');
      return;
    }

    const mat = materials.find(m => m.id === project.materialId);
    if (!mat) return;

    // Convert CM to Meters for material calculation
    const wM = project.width / 100;
    const hM = project.height / 100;
    const sM = project.spacing / 100;

    // Logic: A simple grid (frame + vertical bars)
    // The perimeter (2w + 2h) already includes the outer vertical bars.
    const framePerimeter = (wM * 2) + (hM * 2);
    
    // Internal bars calculation:
    // We only need bars that are NOT the edges.
    // If width is 100cm and spacing is 10cm, we have bars at 10, 20... 90 (9 bars).
    const numInternalBars = Math.max(0, Math.ceil(project.width / project.spacing) - 1);
    const internalBarsLength = numInternalBars * hM;
    
    const totalLength = framePerimeter + internalBarsLength;

    const result: MaterialQuantity = {
      materialId: mat.id,
      materialName: `${mat.name} (${mat.specs})`,
      quantity: Number(totalLength.toFixed(2)),
      unit: mat.unit,
      totalPrice: totalLength * mat.pricePerUnit
    };

    setCalculation([result]);
    setStep(3);
  };

  const handleSaveBudget = () => {
    const newBudget: Budget = {
      id: crypto.randomUUID(),
      projectName: project.name || 'Projeto Sem Nome',
      creationDate: new Date().toISOString(),
      dimensions: [
        { label: 'Largura', value: project.width, unit: 'cm' },
        { label: 'Altura', value: project.height, unit: 'cm' },
        { label: 'Espaçamento', value: project.spacing, unit: 'cm' }
      ],
      materials: calculation,
      startDate: project.startDate,
      deliveryDate: project.deliveryDate,
      notes: 'Calculado automaticamente via Serralheria Pro'
    };

    storage.saveBudget(newBudget);
    toast.success('Orçamento salvo com sucesso!');
    setStep(4);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-gray-900 font-sans tracking-tight">Novo Cálculo</h1>
        <p className="text-sm text-gray-500 font-sans mt-2">Escolha as dimensões e materiais para sua estrutura</p>
      </div>

      {/* Stepper */}
      <div className="flex justify-center mb-12">
        <div className="flex items-center gap-4">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step >= s ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}`}>
                {s}
              </div>
              {s < 4 && <div className={`w-12 h-0.5 mx-2 ${step > s ? 'bg-gray-900' : 'bg-gray-100'}`} />}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm"
          >
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              Identificação do Projeto
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Nome do Projeto / Cliente</label>
                <input
                  type="text"
                  value={project.name}
                  onChange={e => setProject({ ...project, name: e.target.value })}
                  placeholder="Ex: Grade Janela Sala"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Data de Início</label>
                  <input
                    type="date"
                    value={project.startDate}
                    onChange={e => setProject({ ...project, startDate: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Previsão de Entrega</label>
                  <input
                    type="date"
                    value={project.deliveryDate}
                    onChange={e => setProject({ ...project, deliveryDate: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 text-sm"
                  />
                </div>
              </div>
              
              <button
                onClick={() => setStep(2)}
                className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
              >
                Próximo Passo
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Ruler className="w-5 h-5 text-gray-400" />
                Dimensões (Centímetros)
              </h2>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Largura (cm)</label>
                    <input
                      type="number"
                      step="1"
                      value={project.width || ''}
                      onChange={e => setProject({ ...project, width: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Altura (cm)</label>
                    <input
                      type="number"
                      step="1"
                      value={project.height || ''}
                      onChange={e => setProject({ ...project, height: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 font-mono">
                    Espaçamento entre barras (cm): {project.spacing}cm
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={project.spacing}
                    onChange={e => setProject({ ...project, spacing: Number(e.target.value) })}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Escolha o Perfil Principal</label>
                  <div className="grid grid-cols-1 gap-2">
                    {materials.map(m => (
                      <button
                        key={m.id}
                        onClick={() => setProject({ ...project, materialId: m.id })}
                        className={`p-3 text-left rounded-xl border-2 transition-all ${project.materialId === m.id ? 'border-gray-900 bg-gray-50' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <div className="text-sm font-bold">{m.name}</div>
                        <div className="text-[10px] text-gray-500 uppercase">{m.specs} • R$ {m.pricePerUnit}/{m.unit}</div>
                      </button>
                    ))}
                    {materials.length === 0 && (
                      <p className="text-xs text-red-500 p-2 bg-red-50 rounded italic whitespace-pre-wrap">Nenhum material cadastrado. Vá em "Materiais" primeiro.</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={() => setStep(1)} className="flex-1 py-4 text-gray-500 bg-gray-100 rounded-xl font-bold hover:bg-gray-200">Voltar</button>
                  <button
                    onClick={handleCalculate}
                    className="flex-[2] bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                  >
                    <Calculator className="w-5 h-5" />
                    Calcular Gasto
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 p-8 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white relative overflow-hidden">
               <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
               <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8 z-10">Pré-visualização (SVG)</h3>
               
               <div className="w-full aspect-square border-2 border-gray-700 rounded-lg p-4 flex items-center justify-center z-10">
                 {project.width && project.height ? (
                    <svg
                      viewBox={`0 0 ${Math.max(project.width, project.height) * 1.2} ${Math.max(project.width, project.height) * 1.2}`}
                      className="w-full h-full text-white"
                      style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.2))' }}
                    >
                      {/* Outer Frame */}
                      <rect
                        x="0"
                        y="0"
                        width={project.width}
                        height={project.height}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      {/* Vertical Bars */}
                      {Array.from({ length: Math.floor(project.width / project.spacing) }).map((_, i) => (
                        <line
                          key={i}
                          x1={(i + 1) * project.spacing}
                          y1="0"
                          x2={(i + 1) * project.spacing}
                          y2={project.height}
                          stroke="currentColor"
                          strokeWidth="1"
                          opacity="0.6"
                        />
                      ))}
                    </svg>
                 ) : (
                   <span className="text-gray-500 italic text-sm">Insira dimensões</span>
                 )}
               </div>

               <div className="mt-8 grid grid-cols-2 gap-8 w-full z-10">
                 <div>
                   <span className="block text-[8px] uppercase tracking-widest text-gray-500 mb-1">Largura</span>
                   <span className="text-2xl font-mono">{project.width || '0'}cm</span>
                 </div>
                 <div>
                   <span className="block text-[8px] uppercase tracking-widest text-gray-500 mb-1">Altura</span>
                   <span className="text-2xl font-mono">{project.height || '0'}cm</span>
                 </div>
               </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-8 rounded-2xl border border-gray-200 shadow-lg max-w-2xl mx-auto"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Projeto Calculado</h2>
              <p className="text-gray-500">Confira o resumo de materiais gastos</p>
            </div>

            <div className="space-y-6 mb-8">
              {calculation.map((res, idx) => (
                <div key={idx} className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-gray-900">{res.materialName}</span>
                    <span className="text-xs text-gray-400 bg-white px-2 py-1 rounded">Total</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <div className="text-4xl font-mono font-bold tracking-tighter">
                      {res.quantity} <span className="text-lg text-gray-400 font-sans">{res.unit}</span>
                    </div>
                    {res.totalPrice && (
                      <div className="text-xl font-mono text-green-600 font-bold">
                        R$ {res.totalPrice.toFixed(2)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="flex-1 py-4 text-gray-500 bg-gray-100 rounded-xl font-bold hover:bg-gray-200">Ajustar Medidas</button>
              <button
                onClick={handleSaveBudget}
                className="flex-[2] bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-gray-200"
              >
                <Save className="w-5 h-5" />
                Salvar Orçamento
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 scale-125">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">Sucesso!</h1>
            <p className="text-gray-500 max-w-sm mx-auto mb-10">
              O orçamento do projeto "{project.name}" foi salvo no seu histórico.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => {
                  setStep(1);
                  setProject({
                    name: '',
                    width: 0,
                    height: 0,
                    spacing: 15,
                    materialId: '',
                    startDate: new Date().toISOString().split('T')[0],
                    deliveryDate: ''
                  });
                }}
                className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-gray-800 transition-all"
              >
                Novo Cálculo
              </button>
              <button
                onClick={() => window.location.href = '#history'} // Just to trigger update in parent if I used hashing, but I'll use state
                className="bg-gray-100 text-gray-600 px-8 py-4 rounded-xl font-bold hover:bg-gray-200"
              >
                Ver Histórico
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
