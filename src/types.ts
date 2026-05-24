/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Institution' | 'Student' | 'Verifier';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  institutionId?: string; // For Institution users
  studentRollNo?: string;  // For Student users
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  email: string;
  location: string;
  establishedYear: string;
  status: 'pending' | 'approved' | 'rejected';
  certificateCount: number;
  createdAt: string;
}

export interface AuditLog {
  action: string;
  performedBy: string;
  userRole: string;
  timestamp: string;
  details: string;
}

export interface Certificate {
  id: string;
  studentName: string;
  studentRollNo: string;
  institutionId: string;
  institutionName: string;
  courseName: string;
  graduationDate: string;
  gpa: string;
  grade: string;
  certificateNo: string;
  verificationId: string;
  status: 'valid' | 'invalid' | 'expired';
  blockHash: string; // Simulated blockchain hash
  previousHash: string;
  createdAt: string;
  rawFileUrl?: string; // Optional image or document name
  rawFileBase64?: string; // Loaded image
  auditLogs: AuditLog[];
}

export interface VerificationLog {
  id: string;
  certificateId: string;
  certificateNo: string;
  courseName: string;
  studentName: string;
  institutionName: string;
  verifierEmail: string;
  verifierName: string;
  result: 'valid' | 'invalid' | 'expired' | 'unverified';
  timestamp: string;
  ipAddress: string;
  notes?: string;
  blockchainVerified: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  timestamp: string;
  read: boolean;
}

export interface SystemStats {
  totalCertificates: number;
  totalInstitutions: number;
  totalVerifications: number;
  activeStudents: number;
}
