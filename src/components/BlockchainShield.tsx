/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, CheckCircle, AlertTriangle, Clock, RefreshCw } from 'lucide-react';

interface BlockchainShieldProps {
  status: 'valid' | 'invalid' | 'expired' | 'unverified';
  blockHash: string;
  previousHash?: string;
  timestamp?: string;
  institutionName?: string;
}

export default function BlockchainShield({
  status,
  blockHash,
  previousHash = "0000000000000000000000000000000000000000000000000000000000000000",
  timestamp = new Date().toISOString(),
  institutionName = "Regulated Ledger"
}: BlockchainShieldProps) {
  
  const statusConfig = {
    valid: {
      color: 'from-emerald-500/10 to-teal-500/5 text-emerald-600 border-emerald-500/30',
      icon: CheckCircle,
      heading: 'CRYPTOGRAPHICALLY GENUINE',
      desc: 'This academic certificate matches the immutable distributed ledger with decentralized consensus signatures.'
    },
    expired: {
      color: 'from-amber-500/10 to-orange-500/5 text-amber-600 border-amber-500/30',
      icon: Clock,
      heading: 'VALIDITY EXPIRED',
      desc: 'The cryptographic proof is genuine, but the academic credentials verification period has reached its sunset limit.'
    },
    invalid: {
      color: 'from-rose-500/10 to-red-500/5 text-rose-600 border-rose-500/30',
      icon: AlertTriangle,
      heading: 'FRAUDULENT OR ALTERED',
      desc: 'The validation signature does not match the block header. The integrity seal is broken or compromised!'
    },
    unverified: {
      color: 'from-slate-500/10 to-zinc-500/5 text-slate-600 border-slate-300',
      icon: AlertTriangle,
      heading: 'NO CRYPTO MATCH FOUND',
      desc: 'No matching academic serial, fingerprint, or institution credential matches the public register.'
    }
  };

  const current = statusConfig[status] || statusConfig.unverified;
  const StatusIcon = current.icon;

  return (
    <div id="blockchain-shield" className="relative p-6 rounded-2xl border bg-white/85 shadow-lg overflow-hidden backdrop-blur-md">
      {/* Visual cyber-grid styling background */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10 pointer-events-none" />
      
      {/* Decorative pulse glow based on status */}
      <div className={`absolute -right-12 -top-12 w-32 height-32 rounded-full blur-2xl opacity-15 bg-gradient-to-br ${status === 'valid' ? 'from-emerald-400 to-teal-400' : status === 'invalid' ? 'from-rose-400 to-red-400' : 'from-amber-400 to-amber-600'}`} />

      <div className="flex flex-col md:flex-row items-start gap-4">
        <div className={`p-4 rounded-xl border bg-gradient-to-br ${current.color} shadow-sm shrink-0 flex items-center justify-center`}>
          <StatusIcon className="w-8 h-8 animate-pulse" />
        </div>
        
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-widest font-display text-slate-400 uppercase">LEDGER STATUS</span>
            <div className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border ${
              status === 'valid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
              status === 'expired' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
              'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {status === 'valid' ? 'Verified Legal Proof' : status === 'expired' ? 'Ledger Block Expired' : 'Security Warning'}
            </div>
          </div>
          
          <h4 className="text-lg font-bold font-display tracking-tight text-slate-900 leading-tight">
            {current.heading}
          </h4>
          
          <p className="text-sm text-slate-600 leading-relaxed font-sans">
            {current.desc}
          </p>
        </div>
      </div>

      {/* Embedded Crypto Ledger Hash values */}
      <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="space-y-1">
          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase font-display flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-blue-500" /> Current Block Hash Checksum
          </div>
          <div className="font-mono bg-slate-50/80 p-2 rounded border border-slate-100 text-[10px] truncate text-slate-700 select-all" title={blockHash}>
            {blockHash}
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase font-display flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5 text-slate-400 animate-spin" style={{ animationDuration: '10s' }} /> Combined Parent Node Link
          </div>
          <div className="font-mono bg-slate-50/80 p-2 rounded border border-slate-100 text-[10px] truncate text-slate-700 select-all" title={previousHash}>
            {previousHash}
          </div>
        </div>
      </div>

      {/* Immutable ledger metadata */}
      <div className="mt-4 flex flex-wrap justify-between items-center text-[10px] text-slate-400 font-mono">
        <div>ACC RECOGNITION: {institutionName?.toUpperCase()}</div>
        <div>STAMP TIMESTAMP: {new Date(timestamp).toLocaleString()}</div>
      </div>
    </div>
  );
}
