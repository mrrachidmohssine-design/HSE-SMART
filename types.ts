
export enum AuditStatus {
  DRAFT = 'DRAFT',
  COMPLETED = 'COMPLETED',
  SYNCED = 'SYNCED'
}

export enum ComplianceType {
  OK = 'OK',
  NC = 'NC', // Non-Conformity
  NA = 'NA'  // Not Applicable
}

export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface HSEItem {
  id: string;
  category: string;
  label: string;
  compliance: ComplianceType;
  severity?: Severity;
  observation?: string;
  photos: string[]; // Base64 or URLs
  correctiveAction?: string;
  responsible?: string;
  deadline?: string;
}

export interface HSETemplate {
  id: string;
  name: string;
  sector: string;
  icon: string;
  categories: {
    name: string;
    items: string[];
  }[];
}

export interface HSEAudit {
  id: string;
  templateId: string;
  title: string;
  site: string;
  auditor: string;
  date: string;
  status: AuditStatus;
  items: HSEItem[];
  score: number;
}

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
}
