/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material, Budget } from '../types';

const MATERIALS_KEY = 'serralheria_pro_materials';
const BUDGETS_KEY = 'serralheria_pro_budgets';

export const storage = {
  getMaterials: (): Material[] => {
    const data = localStorage.getItem(MATERIALS_KEY);
    return data ? JSON.parse(data) : [
      { id: '1', name: 'Tubo Quadrado', type: 'Ferro', specs: '20x20x1.2mm', unit: 'm', pricePerUnit: 15.50 },
      { id: '2', name: 'Barra Chata', type: 'Ferro', specs: '1" x 1/8"', unit: 'm', pricePerUnit: 12.00 },
      { id: '3', name: 'Chapa de Aço', type: 'Ferro', specs: '1.2mm', unit: 'm2', pricePerUnit: 85.00 },
    ];
  },

  saveMaterial: (material: Material) => {
    const materials = storage.getMaterials();
    const existingIndex = materials.findIndex(m => m.id === material.id);
    if (existingIndex > -1) {
      materials[existingIndex] = material;
    } else {
      materials.push(material);
    }
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(materials));
  },

  deleteMaterial: (id: string) => {
    const materials = storage.getMaterials().filter(m => m.id !== id);
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(materials));
  },

  getBudgets: (): Budget[] => {
    const data = localStorage.getItem(BUDGETS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveBudget: (budget: Budget) => {
    const budgets = storage.getBudgets();
    budgets.push(budget);
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  },

  deleteBudget: (id: string) => {
    const budgets = storage.getBudgets().filter(b => b.id !== id);
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }
};
