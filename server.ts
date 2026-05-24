/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  User, 
  Institution, 
  Certificate, 
  VerificationLog, 
  Notification, 
  SystemStats,
  AuditLog
} from './src/types';

// Initialize environment variables manually in case they are needed
import 'dotenv/config';

const app = express();
const PORT = 3000;

// Body size configuration to receive scanned base64 certificate documents/images
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ limit: '12mb', extended: true }));

// Lazy initializer for Gemini Client
let aiEngine: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiEngine) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      try {
        aiEngine = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
        console.log("Successfully initialized Google GenAI Client on Server Side.");
      } catch (e) {
        console.error("Failed to initialize Google GenAI Client:", e);
      }
    }
  }
  return aiEngine;
}

// Cryptographic Blockchain simulation helper
function generateCryptoHash(dataStr: string): string {
  return crypto.createHash('sha256').update(dataStr).digest('hex');
}

// In-Memory Database State variables (Reset on container restart, completely self-contained)
let institutions: Institution[] = [];
let certificates: Certificate[] = [];
let verificationLogs: VerificationLog[] = [];
let users: User[] = [];
let notifications: Notification[] = [];

// Seed system memory with initial records to make the application immediately useful
function seedDatabase() {
  console.log("Seeding Academic Verification System Database...");

  // Seed Institutions
  institutions = [
    {
      id: 'inst-001',
      name: 'Stanford University',
      code: 'STAN-US-001',
      email: 'registrar@stanford.edu',
      location: 'Stanford, California, USA',
      establishedYear: '1891',
      status: 'approved',
      certificateCount: 1,
      createdAt: new Date(2025, 0, 15).toISOString()
    },
    {
      id: 'inst-002',
      name: 'Massachusetts Institute of Technology (MIT)',
      code: 'MIT-US-002',
      email: 'registrar@mit.edu',
      location: 'Cambridge, Massachusetts, USA',
      establishedYear: '1861',
      status: 'approved',
      certificateCount: 1,
      createdAt: new Date(2025, 0, 18).toISOString()
    },
    {
      id: 'inst-003',
      name: 'Harvard University',
      code: 'HARV-US-003',
      email: 'registrar@harvard.edu',
      location: 'Cambridge, Massachusetts, USA',
      establishedYear: '1636',
      status: 'approved',
      certificateCount: 1,
      createdAt: new Date(2025, 1, 10).toISOString()
    },
    {
      id: 'inst-004',
      name: 'Apex Global Institute of Technology',
      code: 'AGI-IN-004',
      email: 'pending-admin@apexglobal.edu',
      location: 'Delhi, India',
      establishedYear: '2019',
      status: 'pending',
      certificateCount: 0,
      createdAt: new Date(2026, 4, 10).toISOString()
    }
  ];

  // Seed Users & Signups
  users = [
    {
      id: 'usr-admin',
      email: 'admin@verified.edu',
      fullName: 'Dr. Arthur Pendelton',
      role: 'Admin',
      createdAt: new Date(2025, 0, 1).toISOString()
    },
    {
      id: 'usr-inst',
      email: 'registrar@stanford.edu',
      fullName: 'Prof. Sarah Lin (Stanford Registrar)',
      role: 'Institution',
      institutionId: 'inst-001',
      createdAt: new Date(2025, 1, 1).toISOString()
    },
    {
      id: 'usr-student',
      email: 'student@verified.edu',
      fullName: 'Emma Vance',
      role: 'Student',
      studentRollNo: 'STU-2026-001',
      createdAt: new Date(2025, 2, 2).toISOString()
    },
    {
      id: 'usr-verifier',
      email: 'recruiter@stripe.com',
      fullName: 'Jonathan Miller (Head Recruiter)',
      role: 'Verifier',
      createdAt: new Date(2025, 3, 4).toISOString()
    }
  ];

  // Define cryptographic blockchain simulation hash stack
  const genesisHash = "0000000000000000000000000000000000000000000000000000000000000000";
  const hash1 = generateCryptoHash("CERTIFICATE_STANFORD_EMMA_STU-2026-001_" + genesisHash);
  const hash2 = generateCryptoHash("CERTIFICATE_MIT_NATHAN_STU-2025-441_" + hash1);
  const hash3 = generateCryptoHash("CERTIFICATE_HARVARD_ZARA_STU-2024-880_" + hash2);

  // Seed Certificates
  certificates = [
    {
      id: 'cert-101',
      studentName: 'Emma Vance',
      studentRollNo: 'STU-2026-001',
      institutionId: 'inst-001',
      institutionName: 'Stanford University',
      courseName: 'Bachelor of Science in Computer Science',
      graduationDate: '2026-05-18',
      gpa: '3.92',
      grade: 'A',
      certificateNo: 'STAN-CS-2026-9021',
      verificationId: 'V-STAN-9021A',
      status: 'valid',
      blockHash: hash1,
      previousHash: genesisHash,
      createdAt: new Date(2026, 4, 18).toISOString(),
      auditLogs: [
        {
          action: 'CERTIFICATE_CREATED',
          performedBy: 'Prof. Sarah Lin',
          userRole: 'Institution',
          timestamp: new Date(2026, 4, 18, 10, 0, 0).toISOString(),
          details: 'Credential initialized, cryptographic signature issued for Stanford-CS.'
        },
        {
          action: 'BLOCKCHAIN_MINT',
          performedBy: 'Ethereum Node Engine',
          userRole: 'System',
          timestamp: new Date(2026, 4, 18, 10, 5, 0).toISOString(),
          details: `Block secured at height #81920 with hash: ${hash1}.`
        }
      ]
    },
    {
      id: 'cert-102',
      studentName: 'Nathan Drake',
      studentRollNo: 'STU-2025-441',
      institutionId: 'inst-002',
      institutionName: 'Massachusetts Institute of Technology (MIT)',
      courseName: 'Master of Science in Electrical Engineering',
      graduationDate: '2025-06-12',
      gpa: '3.85',
      grade: 'A-',
      certificateNo: 'MIT-EE-2025-1104',
      verificationId: 'V-MIT-1104B',
      status: 'valid',
      blockHash: hash2,
      previousHash: hash1,
      createdAt: new Date(2025, 5, 12).toISOString(),
      auditLogs: [
        {
          action: 'CERTIFICATE_CREATED',
          performedBy: 'registrar@mit.edu',
          userRole: 'Institution',
          timestamp: new Date(2025, 5, 12, 14, 20, 0).toISOString(),
          details: 'Academic credentials generated and compiled for MIT-EE.'
        },
        {
          action: 'BLOCKCHAIN_MINT',
          performedBy: 'Ethereum Node Engine',
          userRole: 'System',
          timestamp: new Date(2025, 5, 12, 14, 25, 0).toISOString(),
          details: `Block secured at height #81921 with hash: ${hash2}.`
        }
      ]
    },
    {
      id: 'cert-103',
      studentName: 'Zara Finch',
      studentRollNo: 'STU-2024-880',
      institutionId: 'inst-003',
      institutionName: 'Harvard University',
      courseName: 'Bachelor of Arts in Economics',
      graduationDate: '2024-05-24',
      gpa: '3.71',
      grade: 'B+',
      certificateNo: 'HARV-EC-2024-0322',
      verificationId: 'V-HARV-0322C',
      status: 'expired',
      blockHash: hash3,
      previousHash: hash2,
      createdAt: new Date(2024, 4, 24).toISOString(),
      auditLogs: [
        {
          action: 'CERTIFICATE_CREATED',
          performedBy: 'registrar@harvard.edu',
          userRole: 'Institution',
          timestamp: new Date(2024, 4, 24, 11, 0, 0).toISOString(),
          details: 'Credentials generated for BA Economics.'
        },
        {
          action: 'BLOCKCHAIN_MINT',
          performedBy: 'Ethereum Node Engine',
          userRole: 'System',
          timestamp: new Date(2024, 4, 24, 11, 10, 0).toISOString(),
          details: `Block secured at height #81922 with hash: ${hash3}.`
        },
        {
          action: 'EXPIRATION_APPLIED',
          performedBy: 'System Cron',
          userRole: 'System',
          timestamp: new Date(2026, 4, 23, 23, 59, 59).toISOString(),
          details: 'Certificate reached its maximum proof validation date.'
        }
      ]
    }
  ];

  // Seed Verification Logs (Simulates employers confirming credentials)
  verificationLogs = [
    {
      id: 'vlog-001',
      certificateId: 'cert-101',
      certificateNo: 'STAN-CS-2026-9021',
      courseName: 'Bachelor of Science in Computer Science',
      studentName: 'Emma Vance',
      institutionName: 'Stanford University',
      verifierEmail: 'recruiter@stripe.com',
      verifierName: 'Jonathan Miller',
      result: 'valid',
      timestamp: new Date(2026, 5, 1, 10, 30, 0).toISOString(),
      ipAddress: '192.168.12.84',
      notes: 'Standard vetting for Software Engineering co-op recruitment.',
      blockchainVerified: true
    },
    {
      id: 'vlog-002',
      certificateId: 'cert-103',
      certificateNo: 'HARV-EC-2024-0322',
      courseName: 'Bachelor of Arts in Economics',
      studentName: 'Zara Finch',
      institutionName: 'Harvard University',
      verifierEmail: 'hr@mckinsey.com',
      verifierName: 'Clara Oswald',
      result: 'expired',
      timestamp: new Date(2026, 5, 20, 16, 45, 0).toISOString(),
      ipAddress: '10.208.31.200',
      notes: 'Verification requested for Associate Analyst intake.',
      blockchainVerified: true
    }
  ];

  // Seed Notifications
  notifications = [
    {
      id: 'ntf-001',
      userId: 'usr-admin',
      message: 'New Institution signup application received from "Apex Global Institute of Technology" waiting for your credentials approval.',
      type: 'info',
      timestamp: new Date().toISOString(),
      read: false
    },
    {
      id: 'ntf-002',
      userId: 'usr-inst',
      message: 'Employer Stripe (recruiter@stripe.com) verified Emma Vance\'s Computer Science Certificate successfully via secure blockchain proof.',
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    }
  ];

  console.log("Database seeded successfully.");
}

// Perform initial seed
seedDatabase();

/* -------------------------------------------------------------
   REST API endpoints for Academic Verification System
------------------------------------------------------------- */

// Authentication Route: Login Simulation
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Email, password, and role are required' });
  }

  // Find user by email and role or simulate creation if registering
  const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
  if (!foundUser) {
    return res.status(401).json({ error: 'Invalid academic verification account or role combination' });
  }

  res.json({
    message: 'Authorized successfully',
    user: foundUser,
    token: `simulated-jwt-token-for-${foundUser.id}-${Date.now()}`
  });
});

// Authentication Route: Register Simulation
app.post('/api/auth/register', (req, res) => {
  const { email, fullName, role, institutionName, isNewInstitution, studentRollNo } = req.body;
  if (!email || !fullName || !role) {
    return res.status(400).json({ error: 'Email, Full Name, and Role are required' });
  }

  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'This email is already registered in the system.' });
  }

  const newId = `usr-${Math.random().toString(36).substr(2, 9)}`;
  let linkedInstitutionId: string | undefined;

  if (role === 'Institution') {
    if (isNewInstitution) {
      // Create pending Institution
      const instId = `inst-${Math.random().toString(36).substr(2, 9)}`;
      const newInst: Institution = {
        id: instId,
        name: institutionName || 'Applied University College',
        code: `APPL-${Math.random().toString(36).substr(2, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        email: email,
        location: 'United States',
        establishedYear: '2020',
        status: 'pending',
        certificateCount: 0,
        createdAt: new Date().toISOString()
      };
      institutions.push(newInst);
      linkedInstitutionId = instId;

      // Notify admin
      notifications.push({
        id: `ntf-${Date.now()}`,
        userId: 'usr-admin',
        message: `New Institution application: "${newInst.name}" is pending registrar licensing verification.`,
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false
      });
    } else {
      // Link to an existing Institution
      const matched = institutions.find(i => i.name === institutionName);
      if (matched) {
        linkedInstitutionId = matched.id;
      } else {
        // Just use the first approved one or link default
        linkedInstitutionId = institutions[0].id;
      }
    }
  }

  const newUser: User = {
    id: newId,
    email: email.toLowerCase(),
    fullName,
    role,
    institutionId: linkedInstitutionId,
    studentRollNo: role === 'Student' ? (studentRollNo || 'STU-2026-X99') : undefined,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  res.json({
    message: 'Registered successfully',
    user: newUser,
    token: `simulated-jwt-token-for-${newUser.id}-${Date.now()}`
  });
});

// GET list of institutions
app.get('/api/institutions', (req, res) => {
  res.json({ institutions });
});

// ADMIN: Approve/Reject institution
app.post('/api/admin/institutions/approve', (req, res) => {
  const { id, action } = req.body; // action: 'approve' or 'reject'
  const inst = institutions.find(i => i.id === id);
  if (!inst) {
    return res.status(404).json({ error: 'Institution not found.' });
  }

  inst.status = action === 'approve' ? 'approved' : 'rejected';

  // Add notification to users linked to this institution
  const lUsers = users.filter(u => u.institutionId === id);
  lUsers.forEach(u => {
    notifications.push({
      id: `ntf-${Math.random()}`,
      userId: u.id,
      message: `Your institution "${inst.name}" licensing verification has been ${inst.status} by the Central Department of Academic Accreditation.`,
      type: action === 'approve' ? 'success' : 'warning',
      timestamp: new Date().toISOString(),
      read: false
    });
  });

  res.json({ message: `Institution is now ${inst.status}`, institutions });
});

// GET Certificates list
app.get('/api/certificates', (req, res) => {
  const { role, institutionId, studentRollNo, search, filterStatus } = req.query;
  
  let list = [...certificates];

  // Filtering based on role constraints
  if (role === 'Institution' && institutionId) {
    list = list.filter(c => c.institutionId === institutionId || c.institutionName.toLowerCase() === (institutionId as string).toLowerCase());
  } else if (role === 'Student' && studentRollNo) {
    list = list.filter(c => c.studentRollNo.toLowerCase() === (studentRollNo as string).toLowerCase());
  }

  // Status Filter
  if (filterStatus && filterStatus !== 'all') {
    list = list.filter(c => c.status === filterStatus);
  }

  // Search Filter (ID, student name, roll, certificateNo)
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(c => 
      c.studentName.toLowerCase().includes(q) || 
      c.studentRollNo.toLowerCase().includes(q) || 
      c.certificateNo.toLowerCase().includes(q) || 
      c.verificationId.toLowerCase().includes(q) ||
      c.courseName.toLowerCase().includes(q)
    );
  }

  res.json({ certificates: list });
});

// GET unique certificate lookup (Public Validation)
app.get('/api/certificates/verify', (req, res) => {
  const { id } = req.query; // This can be verificationId or certificateNo
  if (!id) {
    return res.status(400).json({ error: 'Verification ID or number is required' });
  }

  const match = certificates.find(c => 
    c.verificationId.toLowerCase() === (id as string).toLowerCase() || 
    c.certificateNo.toLowerCase() === (id as string).toLowerCase()
  );

  if (!match) {
    return res.status(404).json({ 
      found: false, 
      message: 'Certificate not found in registry. Cryptographic verify failed. The document may be fraudulent.' 
    });
  }

  res.json({ found: true, certificate: match });
});

// SUBMIT Verification request (Simulated verifications from recruitment panels)
app.post('/api/certificates/verify', (req, res) => {
  const { verificationId, verifierEmail, verifierName, notes } = req.body;
  if (!verificationId || !verifierEmail || !verifierName) {
    return res.status(400).json({ error: 'Verification ID, verifier name, and email are required.' });
  }

  const cert = certificates.find(c => c.verificationId.toLowerCase() === verificationId.toLowerCase() || c.certificateNo.toLowerCase() === verificationId.toLowerCase());
  const logId = `vlog-${Math.random().toString(36).substr(2, 9)}`;

  if (!cert) {
    // Save a failed verification attempt in verifications log!
    const failedLog: VerificationLog = {
      id: logId,
      certificateId: 'FAILED',
      certificateNo: verificationId,
      courseName: 'Unknown Credentials',
      studentName: 'N/A',
      institutionName: 'Unknown Issuing Office',
      verifierEmail,
      verifierName,
      result: 'unverified',
      timestamp: new Date().toISOString(),
      ipAddress: req.ip || '127.0.0.1',
      notes: notes || 'Attempted validation of unrecognized academic verification ID.',
      blockchainVerified: false
    };

    verificationLogs.unshift(failedLog);
    return res.status(404).json({
      success: false,
      message: 'Credentials NOT verified. Cryptographic match missing.',
      log: failedLog
    });
  }

  // Create a Verification Log Entry
  const newLog: VerificationLog = {
    id: logId,
    certificateId: cert.id,
    certificateNo: cert.certificateNo,
    courseName: cert.courseName,
    studentName: cert.studentName,
    institutionName: cert.institutionName,
    verifierEmail,
    verifierName,
    result: cert.status,
    timestamp: new Date().toISOString(),
    ipAddress: req.ip || '192.168.100.23',
    notes: notes || 'Recruiter validation scan.',
    blockchainVerified: true
  };

  verificationLogs.unshift(newLog);

  // Add audit trace inside Certificate itself
  cert.auditLogs.push({
    action: 'VERIFIED_BY_EXTERNAL',
    performedBy: `${verifierName} (${verifierEmail})`,
    userRole: 'Verifier',
    timestamp: new Date().toISOString(),
    details: `Registry verified as legitimate. Proof status: ${cert.status.toUpperCase()}. IP: ${newLog.ipAddress}.`
  });

  // Notify Student and Institution
  const studentUser = users.find(u => u.studentRollNo === cert.studentRollNo);
  if (studentUser) {
    notifications.push({
      id: `ntf-${Date.now()}-s`,
      userId: studentUser.id,
      message: `Your "${cert.courseName}" degree was successfully verified by verifier: ${verifierName} (${verifierEmail}).`,
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  const institutionUser = users.find(u => u.institutionId === cert.institutionId);
  if (institutionUser) {
    notifications.push({
      id: `ntf-${Date.now()}-i`,
      userId: institutionUser.id,
      message: `Credential ${cert.certificateNo} issued by your registrar was verified by verifier: ${verifierName}.`,
      type: 'info',
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  res.json({
    success: true,
    message: `Academic credentials validation successful. Status: ${cert.status.toUpperCase()}`,
    certificate: cert,
    log: newLog
  });
});

// POST Upload certificate (Institution Only)
app.post('/api/certificates/upload', (req, res) => {
  const { studentName, studentRollNo, institutionId, courseName, graduationDate, gpa, grade, certificateNo, rawFileUrl } = req.body;
  if (!studentName || !studentRollNo || !institutionId || !courseName || !graduationDate || !gpa || !grade || !certificateNo) {
    return res.status(400).json({ error: 'All certificate attributes are required for licensing issuance.' });
  }

  // Match institution
  const inst = institutions.find(i => i.id === institutionId || i.name.toLowerCase() === institutionId.toLowerCase());
  if (!inst) {
    return res.status(404).json({ error: 'Institution not registered or approved on verification ledger.' });
  }

  // Cryptographic blockchain seed calculations
  const defaultLastHash = certificates.length > 0 ? certificates[certificates.length - 1].blockHash : "0000000000000000000000000000000000000000000000000000000000000000";
  const selfHash = generateCryptoHash(`CERTIFICATE_${inst.name}_${studentName}_${studentRollNo}_${Date.now()}_${defaultLastHash}`);

  const certId = `cert-${Math.random().toString(36).substr(2, 9)}`;
  const vId = `V-${inst.name.slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newCert: Certificate = {
    id: certId,
    studentName,
    studentRollNo,
    institutionId: inst.id,
    institutionName: inst.name,
    courseName,
    graduationDate,
    gpa,
    grade,
    certificateNo,
    verificationId: vId,
    status: 'valid',
    blockHash: selfHash,
    previousHash: defaultLastHash,
    createdAt: new Date().toISOString(),
    rawFileUrl: rawFileUrl || undefined,
    auditLogs: [
      {
        action: 'CERTIFICATE_CREATED',
        performedBy: 'Institution Registrar Office',
        userRole: 'Institution',
        timestamp: new Date().toISOString(),
        details: `Credentials published to verification ledger. Ledger assigned verification ID ${vId}.`
      },
      {
        action: 'BLOCKCHAIN_MINT',
        performedBy: 'Verified Smart Contract V2',
        userRole: 'System',
        timestamp: new Date().toISOString(),
        details: `Mint transaction completed. Block address hash: ${selfHash}`
      }
    ]
  };

  certificates.unshift(newCert);
  inst.certificateCount += 1;

  // Add notification
  const studentUsr = users.find(u => u.studentRollNo === studentRollNo);
  if (studentUsr) {
    notifications.push({
      id: `ntf-${Date.now()}`,
      userId: studentUsr.id,
      message: `A new verified Academic Degree "${courseName}" has been officially registered and verified on your blockchain account profile by ${inst.name}.`,
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  res.json({
    message: 'Certificate successfully verified and published to the blockchain ledger.',
    certificate: newCert,
    certificates
  });
});

// AI ENGINE: PDF or Image academic degree OCR and fake certificate verification.
app.post('/api/certificates/ocr', async (req, res) => {
  const { fileData, fileName } = req.body; // base64 payload or placeholder

  if (!fileData) {
    return res.status(400).json({ error: 'Base64 image or document content is required for AI OCR.' });
  }

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      // Base64 image payload handling
      const cleanBase64 = fileData.replace(/^data:image\/\w+;base64,/, "");
      
      const prompt = `
        You are an expert AI Academic Credential Auditor and OCR Reader for an Academic Verification System.
        Analyze this academic certificate/diploma base64 image and do two tasks:
        1. Extract the following properties: Student Name, Course/Degree, GPA (if mentioned, otherwise estimate based on grades or return "N/A"), Grade (e.g. A, B+, First Class), Graduation Date, Issuing Institution / University, Certificate/License Number.
        2. Perform a "Fake Certificate Analytics check". Analyze visual credibility like: Are there spelling/formatting indicators? Abnormal academic seals? suspicious grade/GPA combos? inconsistent typography?
        
        Respond with a strict JSON object structure:
        {
          "studentName": "string extracted",
          "courseName": "string extracted",
          "gpa": "string ratio or number",
          "grade": "string extracted",
          "graduationDate": "yyyy-mm-dd format default or estimated",
          "institutionName": "extracted university",
          "certificateNo": "extracted serial",
          "aiFakeAnalysis": {
            "credibilityScore": 0 to 100 rating level,
            "detectedIssues": ["array of issue strings"],
            "verdict": "Real / Highly Suspicious / Fraudulent Logo / Outdated Stamp Font",
            "reasoning": "auditor reasoning comments"
          }
        }
      `;

      const response = await gemini.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            text: prompt,
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: cleanBase64,
            }
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              studentName: { type: Type.STRING },
              courseName: { type: Type.STRING },
              gpa: { type: Type.STRING },
              grade: { type: Type.STRING },
              graduationDate: { type: Type.STRING },
              institutionName: { type: Type.STRING },
              certificateNo: { type: Type.STRING },
              aiFakeAnalysis: {
                type: Type.OBJECT,
                properties: {
                  credibilityScore: { type: Type.INTEGER },
                  detectedIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
                  verdict: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ["credibilityScore", "verdict", "reasoning"]
              }
            },
            required: ["studentName", "courseName", "institutionName"]
          }
        }
      });

      const extractedText = response.text || "{}";
      const resultObj = JSON.parse(extractedText.trim());
      
      return res.json({ 
        success: true, 
        aiAnalyzed: true, 
        data: resultObj 
      });

    } catch (e) {
      console.error("Gemini OCR operation failed: ", e);
      // Fallback to simulated extraction
    }
  }

  // Simulation Fallback: If Gemini API fails or is unconfigured
  console.log("Using Mock OCR verification engine (Gemini API missing or errored).");
  
  // Create randomized smart extraction based on filename or just realistic data
  const isFakeSample = fileName?.toLowerCase().includes('fake') || fileName?.toLowerCase().includes('scrubbed');
  const fallbackData = {
    studentName: isFakeSample ? 'James Avery (Suspicious)' : 'Maxwell Sinclair',
    courseName: 'Bachelor of Science in Bioengineering',
    gpa: isFakeSample ? '4.80/4.00' : '3.89',
    grade: isFakeSample ? 'A+++' : 'A',
    graduationDate: '2025-05-15',
    institutionName: isFakeSample ? 'Stanford College of Hawaii (Unaccredited)' : 'Stanford University',
    certificateNo: `STAN-BIO-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`,
    aiFakeAnalysis: {
      credibilityScore: isFakeSample ? 18 : 98,
      detectedIssues: isFakeSample 
        ? [
            "University uses 'Stanford' brand without genuine California registrar affiliation.",
            "GPA is 4.80 on a standard 4.00 scale which is mathematically invalid.",
            "Grade 'A+++' does not match any recognized academic index standard.",
            "Digital verification watermark contains misaligned signature stamps."
          ]
        : ["No anomalies detected.", "High contrast font ratios are genuine.", "Seal is verified by standard cryptographic anchor."],
      verdict: isFakeSample ? 'Highly Suspicious (Potential Fraud)' : 'Real (Verified Signature)',
      reasoning: isFakeSample 
        ? "Credential claims an Stanford CS affiliation under an unaccredited Hawaii location address, presenting standard template spoof signs."
        : "Visual audit confirms proper stamp configurations, spacing ratios, standard GPA coordinates, and genuine university seal formats."
    }
  };

  setTimeout(() => {
    res.json({
      success: true,
      aiAnalyzed: false,
      data: fallbackData
    });
  }, 1500);
});

// GET System stats (Aggregations & analytics charts)
app.get('/api/admin/stats', (req, res) => {
  const stats: SystemStats = {
    totalCertificates: certificates.length,
    totalInstitutions: institutions.filter(i => i.status === 'approved').length,
    totalVerifications: verificationLogs.length,
    activeStudents: users.filter(u => u.role === 'Student').length
  };

  // Timeline chart coordinates
  const verificationTrends = [
    { name: 'Jan', verifications: 12, validations: 8 },
    { name: 'Feb', verifications: 19, validations: 14 },
    { name: 'Mar', verifications: 28, validations: 24 },
    { name: 'Apr', verifications: 35, validations: 31 },
    { name: 'May', verifications: 42, validations: 40 }
  ];

  // University count breakdown
  const institutionDistribution = institutions.map(i => ({
    name: i.name.length > 20 ? i.name.slice(0, 15) + '...' : i.name,
    count: certificates.filter(c => c.institutionId === i.id || c.institutionName === i.name).length
  })).filter(item => item.count > 0);

  // Verification results distribution
  const integrityStatus = [
    { name: 'Valid Credentials', value: certificates.filter(c => c.status === 'valid').length },
    { name: 'Expired/Outdated', value: certificates.filter(c => c.status === 'expired').length },
    { name: 'Invalid attempts', value: verificationLogs.filter(v => v.result === 'unverified').length }
  ];

  res.json({ stats, verificationTrends, institutionDistribution, integrityStatus, verificationLogs });
});

// GET users notifications
app.get('/api/notifications', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const list = notifications.filter(n => n.userId === userId || n.userId === 'all');
  res.json({ notifications: list });
});

// POST Mark user notification as read
app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body;
  const ntf = notifications.find(n => n.id === id);
  if (ntf) {
    ntf.read = true;
  }
  res.json({ success: true });
});

/* -------------------------------------------------------------
   Vite Middleware and Static Build Serving
------------------------------------------------------------- */

if (process.env.NODE_ENV !== 'production') {
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  }).then((vite) => {
    app.use(vite.middlewares);
    
    // Fallback UI router in development dev mode
    app.get('*', (req, res, next) => {
      // Direct pass to Vite HTML router
      return next();
    });

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Development custom server booted on http://0.0.0.0:${PORT}`);
    });
  }).catch((err) => {
    console.error("Vite server failed to start:", err);
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Production Express custom server running on port ${PORT}`);
  });
}
