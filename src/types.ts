/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UnitType = 'm' | 'cm' | 'un' | 'kg' | 'm2';

export interface Material {
  id: string;
  name: string;
  type: string; // e.g., Tubo Quadrado, Cantoneira, Chapa
  specs: string; // e.g., 20x20x1.2mm
  unit: UnitType;
  pricePerUnit: number;
}

export interface ProjectDimension {
  label: string;
  value: number;
  unit: string;
}

export interface MaterialQuantity {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: UnitType;
  totalPrice?: number;
}

export interface Budget {
  id: string;
  projectName: string;
  creationDate: string;
  dimensions: ProjectDimension[];
  materials: MaterialQuantity[];
  startDate?: string;
  deliveryDate?: string;
  notes?: string;
}

export type StructureType = 'grade' | 'portao' | 'cobertura' | 'outro';
