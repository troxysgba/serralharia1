/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { storage } from '../lib/storage';
import { Material, UnitType } from '../types';
import { Plus, Trash2, Edit2, Package, Tag, Layers, Ruler } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'react-hot-toast';

export default function MaterialRegistration() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<Partial<Material>>({
    name: '',
    type: '',
    specs: '',
    unit: 'm',
    pricePerUnit: 0
  });

  useEffect(() => {
    setMaterials(storage.getMaterials());
  }, []);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!currentMaterial.name || !currentMaterial.type || !currentMaterial.specs) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const materialToSave: Material = {
      id: currentMaterial.id || crypto.randomUUID(),
      name: currentMaterial.name as string,
      type: currentMaterial.type as string,
      specs: currentMaterial.specs as string,
      unit: (currentMaterial.unit as UnitType) || 'm',
      pricePerUnit: Number(currentMaterial.pricePerUnit) || 0
    };

    storage.saveMaterial(materialToSave);
    setMaterials(storage.getMaterials());
    setIsEditing(false);
    setCurrentMaterial({ name: '', type: '', specs: '', unit: 'm', pricePerUnit: 0 });
    toast.success(currentMaterial.id ? 'Material atualizado!' : 'Material cadastrado!');
  };

  const handleEdit = (material: Material) => {
    setCurrentMaterial(material);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja excluir este material?')) {
      storage.deleteMaterial(id);
      setMaterials(storage.getMaterials());
      toast.success('Material removido');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">Catálogo de Materiais</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">Gerencie os perfis e ferragens usados nos projetos</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-1">
          <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-6">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {isEditing ? 'Editar Material' : 'Novo Material'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nome do Perfil</label>
                <div className="relative">
                  <Package className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={currentMaterial.name}
                    onChange={e => setCurrentMaterial({ ...currentMaterial, name: e.target.value })}
                    placeholder="Ex: Tubo Quadrado"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Categoria (Tipo)</label>
                <div className="relative">
                  <Layers className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={currentMaterial.type}
                    onChange={e => setCurrentMaterial({ ...currentMaterial, type: e.target.value })}
                    placeholder="Ex: Ferro, Alumínio"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Especificações</label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={currentMaterial.specs}
                    onChange={e => setCurrentMaterial({ ...currentMaterial, specs: e.target.value })}
                    placeholder="Ex: 20x20x1.2mm"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Unidade</label>
                  <select
                    value={currentMaterial.unit}
                    onChange={e => setCurrentMaterial({ ...currentMaterial, unit: e.target.value as UnitType })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 text-sm appearance-none"
                  >
                    <option value="m">Metros (m)</option>
                    <option value="un">Unidade (un)</option>
                    <option value="kg">Quilo (kg)</option>
                    <option value="m2">M²</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Preço Un.</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-[10px] font-bold text-gray-400">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={currentMaterial.pricePerUnit}
                      onChange={e => setCurrentMaterial({ ...currentMaterial, pricePerUnit: Number(e.target.value) })}
                      className="w-full pl-8 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-gray-900 text-white py-3 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all active:scale-95 shadow-sm"
                >
                  {isEditing ? 'Salvar Alterações' : 'Cadastrar Material'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setCurrentMaterial({ name: '', type: '', specs: '', unit: 'm', pricePerUnit: 0 });
                    }}
                    className="px-4 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition-all"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* List Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Material / Specs</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Unidade</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Preço</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {materials.map(material => (
                  <motion.tr
                    layout
                    key={material.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900 text-sm">{material.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-mono">{material.specs}</span>
                        <span className="text-[10px] text-gray-400 italic">{material.type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                        {material.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-mono font-bold text-gray-900">
                        R$ {material.pricePerUnit.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => handleEdit(material)}
                          className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(material.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {materials.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic text-sm">
                      Nenhum material cadastrado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
