/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { storage } from '../lib/storage';
import { Budget } from '../types';
import { FileText, Download, Trash2, Calendar, Ruler, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function BudgetHistory() {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useEffect(() => {
    setBudgets(storage.getBudgets());
  }, []);

  const handleDelete = (id: string) => {
    if (confirm('Deseja excluir este orçamento?')) {
      storage.deleteBudget(id);
      setBudgets(storage.getBudgets());
    }
  };

  const downloadPDF = async (budget: Budget) => {
    const element = document.getElementById(`budget-card-${budget.id}`);
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Orcamento_${budget.projectName}_${budget.creationDate}.pdf`);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o PDF. Tente novamente.');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">Meus Orçamentos</h1>
          <p className="text-sm text-gray-500 font-sans mt-1">Revise e baixe seus projetos anteriores</p>
        </div>
        <div className="bg-gray-100 px-3 py-1 rounded-full text-xs font-medium text-gray-600">
          {budgets.length} registros
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {budgets.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Nenhum orçamento encontrado</h3>
              <p className="text-gray-500 max-w-xs mx-auto mt-2">
                Comece criando um novo projeto para visualizar o histórico aqui.
              </p>
            </div>
          ) : (
            budgets.map((budget) => (
              <motion.div
                key={budget.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden group hover:border-gray-300 transition-colors"
              >
                <div id={`budget-card-${budget.id}`} className="p-6 bg-white">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tight">{budget.projectName}</h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                        <div className="flex items-center text-[10px] text-gray-500">
                          <Calendar className="w-3 h-3 mr-1" />
                          Criado: {new Date(budget.creationDate).toLocaleDateString('pt-BR')}
                        </div>
                        {budget.startDate && (
                          <div className="flex items-center text-[10px] text-blue-600 font-medium">
                            <Calendar className="w-3 h-3 mr-1" />
                            Início: {new Date(budget.startDate).toLocaleDateString('pt-BR')}
                          </div>
                        )}
                        {budget.deliveryDate && (
                          <div className="flex items-center text-[10px] text-green-600 font-medium">
                            <Calendar className="w-3 h-3 mr-1" />
                            Previsão: {new Date(budget.deliveryDate).toLocaleDateString('pt-BR')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                        <Ruler className="w-3 h-3 mr-1" />
                        Medidas do Projeto
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {budget.dimensions.map((dim, idx) => (
                          <div key={idx} className="bg-gray-50 p-2 rounded text-center">
                            <span className="block text-[10px] text-gray-500 uppercase">{dim.label}</span>
                            <span className="font-mono font-medium text-sm">{dim.value}{dim.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                        <Package className="w-3 h-3 mr-1" />
                        Resumo de Materiais
                      </div>
                      <div className="space-y-2">
                        {budget.materials.map((mat, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-50 pb-1">
                            <span className="text-gray-700">{mat.materialName}</span>
                            <span className="font-mono font-bold">{mat.quantity} {mat.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between gap-3">
                  <button
                    onClick={() => downloadPDF(budget)}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Baixar PDF
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
