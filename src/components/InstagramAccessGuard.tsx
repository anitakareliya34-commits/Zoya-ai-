import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Instagram, Check, ShieldCheck, AlertCircle, X, ExternalLink, Copy, Sparkles, HelpCircle } from "lucide-react";

interface InstagramAccessGuardProps {
  recipient: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function InstagramAccessGuard({
  recipient,
  message,
  onConfirm,
  onCancel
}: InstagramAccessGuardProps) {
  // Checkbox states for permissions
  const [allowDeepLink, setAllowDeepLink] = useState(false);
  const [allowRecipient, setAllowRecipient] = useState(false);
  const [allowMessageContent, setAllowMessageContent] = useState(false);
  const [allowClipboard, setAllowClipboard] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sound generator
  const playTick = (freq: number) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.log(e);
    }
  };

  const handleToggle = (setter: React.Dispatch<React.SetStateAction<boolean>>, current: boolean) => {
    playTick(current ? 380 : 580);
    setter(!current);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    playTick(700);
    setTimeout(() => setCopied(false), 2000);
  };

  const allApproved = allowDeepLink && allowRecipient && allowMessageContent && allowClipboard;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      {/* Dynamic glow decoration */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-violet-500/10 blur-[100px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg bg-[#0a0f12] border-2 border-pink-500/30 rounded-3xl p-6 md:p-8 shadow-[0_0_50px_rgba(236,72,153,0.15)] relative overflow-hidden my-auto"
      >
        {/* Colorful Gradient Border Edge */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-500" />

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(236,72,153,0.4)] animate-pulse">
              <Instagram size={24} />
            </div>
            <div>
              <h3 className="text-lg font-sans font-bold text-white tracking-wide">
                Instagram Automator Access
              </h3>
              <p className="text-xs font-mono text-pink-400">
                Awaiting Security Clearances
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              playTick(300);
              onCancel();
            }}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all border border-white/10"
          >
            <X size={16} />
          </button>
        </div>

        {/* Target Profile Card */}
        <div className="bg-[#030608] border border-white/10 rounded-2xl p-4 mb-6 relative">
          <div className="absolute top-3 right-3 text-[9px] font-mono tracking-widest text-white/30 uppercase bg-white/5 px-2 py-0.5 rounded-full">
            Target Payload
          </div>
          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
                Recipient Handle
              </span>
              <span className="text-md font-mono font-bold text-pink-300">
                @{recipient}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
                Message Body
              </span>
              <div className="bg-black/50 border border-white/5 rounded-xl p-3 text-xs text-white/90 font-sans leading-relaxed relative group">
                {message}
                <button
                  onClick={handleCopy}
                  className="absolute right-2.5 bottom-2.5 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white/60 hover:text-white transition-all flex items-center gap-1 text-[10px]"
                  title="Copy message to paste directly inside Instagram Chat"
                >
                  <Copy size={12} />
                  <span>{copied ? "Copied!" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Assistant Commentary */}
        <div className="bg-violet-500/5 border border-violet-500/20 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-serif font-extrabold text-sm flex-shrink-0">
            Z
          </div>
          <div>
            <p className="text-[11px] font-mono text-violet-300 uppercase tracking-wider mb-0.5">
              Zoya's Automated Analysis:
            </p>
            <p className="text-xs text-white/75 leading-relaxed">
              "Durgesh, Instagram Web constraints prevent third-party apps from pushing the send button automatically. I can deep-link you to the user's inbox with your text loaded (or copied), but first, you must grant all permissions below. Do not leave them on read!"
            </p>
          </div>
        </div>

        {/* Access Approvals Checklist */}
        <div className="space-y-3 mb-8">
          <h4 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-2">
            Allow access checks (Approve All To Send):
          </h4>

          {/* 1. Deep Link Access */}
          <button
            onClick={() => handleToggle(setAllowDeepLink, allowDeepLink)}
            className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
              allowDeepLink
                ? "bg-pink-500/10 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              allowDeepLink ? "bg-pink-500 border-pink-400 text-white" : "border-white/30 text-transparent"
            }`}>
              <Check size={12} strokeWidth={3} />
            </div>
            <div className="flex-1">
              <span className="text-xs font-semibold text-white block">
                Allow Instagram Portal Deep-Linking
              </span>
              <span className="text-[10px] text-white/50 block font-mono">
                Opens secure external redirect to ig.me direct message page
              </span>
            </div>
          </button>

          {/* 2. Recipient Match Verified */}
          <button
            onClick={() => handleToggle(setAllowRecipient, allowRecipient)}
            className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
              allowRecipient
                ? "bg-pink-500/10 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              allowRecipient ? "bg-pink-500 border-pink-400 text-white" : "border-white/30 text-transparent"
            }`}>
              <Check size={12} strokeWidth={3} />
            </div>
            <div className="flex-1">
              <span className="text-xs font-semibold text-white block">
                Verify Recipient Identity (@{recipient})
              </span>
              <span className="text-[10px] text-white/50 block font-mono">
                Confirm target handle matches the intended friend correctly
              </span>
            </div>
          </button>

          {/* 3. Message Payload Approval */}
          <button
            onClick={() => handleToggle(setAllowMessageContent, allowMessageContent)}
            className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
              allowMessageContent
                ? "bg-pink-500/10 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              allowMessageContent ? "bg-pink-500 border-pink-400 text-white" : "border-white/30 text-transparent"
            }`}>
              <Check size={12} strokeWidth={3} />
            </div>
            <div className="flex-1">
              <span className="text-xs font-semibold text-white block">
                Approve Message Content Access
              </span>
              <span className="text-[10px] text-white/50 block font-mono">
                Approve sending the payload draft without alterations
              </span>
            </div>
          </button>

          {/* 4. Clipboard Injection Permission */}
          <button
            onClick={() => handleToggle(setAllowClipboard, allowClipboard)}
            className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
              allowClipboard
                ? "bg-pink-500/10 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              allowClipboard ? "bg-pink-500 border-pink-400 text-white" : "border-white/30 text-transparent"
            }`}>
              <Check size={12} strokeWidth={3} />
            </div>
            <div className="flex-1">
              <span className="text-xs font-semibold text-white block">
                Auto Copy & Paste Authorization
              </span>
              <span className="text-[10px] text-white/50 block font-mono">
                Copies text to keyboard clipboard for easy pasting inside Instagram
              </span>
            </div>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              playTick(300);
              onCancel();
            }}
            className="flex-1 py-3 px-4 bg-white/5 text-white border border-white/10 rounded-xl text-xs font-mono font-bold tracking-wider hover:bg-white/10 hover:text-white transition-all order-2 sm:order-1"
          >
            Discard Action
          </button>

          <button
            disabled={!allApproved}
            onClick={() => {
              // Copy to clipboard automatically as part of the confirmed permission flow
              navigator.clipboard.writeText(message);
              playTick(800);
              onConfirm();
            }}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-mono font-bold tracking-wider transition-all flex items-center justify-center gap-2 order-1 sm:order-2 ${
              allApproved
                ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white cursor-pointer shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:scale-[1.02] active:scale-[0.98]"
                : "bg-white/5 border border-white/5 text-white/30 cursor-not-allowed"
            }`}
          >
            <ShieldCheck size={14} />
            <span>{allApproved ? "Grant Access & Open Instagram" : "Locked: Approve All Checks"}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
