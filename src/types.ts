export type Role = 'CEO' | 'Head of Operations' | 'Customer Relations Manager' | 'CCD' | 'Inspector' | 'Branch Supervisor' | 'Director of Operations' | 'OWNER';

export interface User {
  id: string;
  name: string;
  email?: string;
  role: Role;
  branchId?: string; // Optional, mainly for Branch Supervisor
}

export interface Branch {
  id: string;
  name: string;
  supervisorId: string;
  supervisorName: string;
}

export type InspectionStatus = 'Draft' | 'Completed';

export interface InspectionSectionItem {
  id: string;
  name: string;
  rating?: number; // 1-5
  passFail?: 'Pass' | 'Fail';
  comment?: string;
  photoUrl?: string;
  correctiveAction?: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface InspectionSection {
  id: string;
  title: string;
  items: InspectionSectionItem[];
  imageUrl?: string;
}

export interface Inspection {
  id: string;
  date: string;
  time: string;
  inspectorId: string;
  inspectorName: string;
  branchId: string;
  branchName: string;
  supervisorName: string;
  status: InspectionStatus;
  location?: string;
  weather?: string;
  deviceTelemetry?: string;
  sections: InspectionSection[];
  overallScore?: number; // 0-100
  ratingText?: string;
}
