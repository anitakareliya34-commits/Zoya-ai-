import React, { useState, useEffect, useRef } from "react";
import { 
  Phone, MessageSquare, Users, X, Send, PhoneOff, CornerDownLeft, 
  Smartphone, Volume2, VolumeX, ShieldAlert, Sparkles, UserPlus, CheckCircle,
  LayoutGrid, Instagram, Youtube, Mail, Compass, Twitter, Linkedin, Github, Music, Search, Globe, ExternalLink,
  ShieldCheck, Lock, Unlock, Check, Mic, Camera, MapPin, Bell, Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Contact {
  name: string;
  number: string;
  role: string;
  avatar: string;
  description: string;
}

interface MobileDeckProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerZoyaAction: (text: string) => void;
  appState: "idle" | "listening" | "processing" | "speaking";
}

const PRESET_CONTACTS: Contact[] = [
  { 
    name: "Durgesh (Creator 👑)", 
    number: "+91 9876543210", 
    role: "Boss/Creator", 
    avatar: "👑",
    description: "The mastermind. Zoya's ultimate creator who gets roasted the most."
  },
  { 
    name: "Padosi Sharma Ji (Neighbour 👁️)", 
    number: "+91 8888877777", 
    role: "Professional Complainer", 
    avatar: "👁️",
    description: "Always looking through the window, complains about Zoya talking too loud."
  },
  { 
    name: "Nikhil (Best Friend 📱)", 
    number: "+91 9999911111", 
    role: "Meme Supplier", 
    avatar: "📱",
    description: "Sends useless reels at 3 AM. Zoya thinks he needs a real hobby."
  },
  { 
    name: "Delivery Guy (Pizza 🍕)", 
    number: "+91 7777766666", 
    role: "Savior of Hunger", 
    avatar: "🍕",
    description: "Always '5 mins away'. Zoya is ready to eat him alive if the pizza is cold."
  },
  { 
    name: "Mummy (Super Boss ❤️)", 
    number: "+91 9119119119", 
    role: "Chappal Throwing Expert", 
    avatar: "❤️",
    description: "The only person Zoya is actually scared of. Extreme authority."
  }
];

export default function MobileDeck({ isOpen, onClose, onTriggerZoyaAction, appState }: MobileDeckProps) {
  const [activeTab, setActiveTab] = useState<"call" | "message" | "contacts" | "apps">("apps");

  // PWA Install States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isAlreadyInstalled, setIsAlreadyInstalled] = useState(() => {
    return window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
  });

  // Browser Hardware Permission States
  const [micPermission, setMicPermission] = useState<"granted" | "denied" | "prompt">("prompt");
  const [cameraPermission, setCameraPermission] = useState<"granted" | "denied" | "prompt">("prompt");
  const [locationPermission, setLocationPermission] = useState<"granted" | "denied" | "prompt">("prompt");
  const [notificationPermission, setNotificationPermission] = useState<"default" | "granted" | "denied">("default");

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Initial check for permissions if available in browser
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "microphone" as any }).then((res) => {
        setMicPermission(res.state as any);
        res.onchange = () => setMicPermission(res.state as any);
      }).catch(() => {});

      navigator.permissions.query({ name: "camera" as any }).then((res) => {
        setCameraPermission(res.state as any);
        res.onchange = () => setCameraPermission(res.state as any);
      }).catch(() => {});

      navigator.permissions.query({ name: "geolocation" }).then((res) => {
        setLocationPermission(res.state as any);
        res.onchange = () => setLocationPermission(res.state as any);
      }).catch(() => {});

      navigator.permissions.query({ name: "notifications" as any }).then((res) => {
        setNotificationPermission(res.state as any);
        res.onchange = () => setNotificationPermission(res.state as any);
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  // Contact Details Permission States
  const [contactsPermissionGranted, setContactsPermissionGranted] = useState(() => {
    return localStorage.getItem("contacts_permission_granted") === "true";
  });
  const [allowNames, setAllowNames] = useState(() => {
    return localStorage.getItem("contacts_permission_granted") === "true";
  });
  const [allowNumbers, setAllowNumbers] = useState(() => {
    return localStorage.getItem("contacts_permission_granted") === "true";
  });
  const [allowAIIntegration, setAllowAIIntegration] = useState(() => {
    return localStorage.getItem("contacts_permission_granted") === "true";
  });
  
  // App Launcher States
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [appSearchQuery, setAppSearchQuery] = useState("");
  const [isAppLoading, setIsAppLoading] = useState(false);
  
  // Call states
  const [dialedNumber, setDialedNumber] = useState("");
  const [activeCall, setActiveCall] = useState<{
    number: string;
    name: string;
    status: "ringing" | "connected" | "ended";
    duration: number;
  } | null>(null);
  
  // Message states
  const [messageRecipient, setMessageRecipient] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messageType, setMessageType] = useState<"whatsapp" | "sms" | "instagram" | "twitter" | "linkedin">("whatsapp");
  const [sentMessages, setSentMessages] = useState<{
    id: string;
    to: string;
    text: string;
    type: "whatsapp" | "sms" | "instagram" | "twitter" | "linkedin";
    timestamp: string;
  }[]>([]);

  const callTimerRef = useRef<any>(null);

  // Sound play simulation
  const playBeep = (freq: number, duration: number) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Ignored
    }
  };

  // Contact details permission handlers
  const handleToggleAllowNames = () => {
    const next = !allowNames;
    setAllowNames(next);
    playBeep(next ? 550 : 350, 0.1);
  };
  const handleToggleAllowNumbers = () => {
    const next = !allowNumbers;
    setAllowNumbers(next);
    playBeep(next ? 550 : 350, 0.1);
  };
  const handleToggleAllowAI = () => {
    const next = !allowAIIntegration;
    setAllowAIIntegration(next);
    playBeep(next ? 550 : 350, 0.1);
  };

  const handleGrantAccess = () => {
    if (allowNames && allowNumbers && allowAIIntegration) {
      setContactsPermissionGranted(true);
      localStorage.setItem("contacts_permission_granted", "true");
      playBeep(880, 0.25);
    } else {
      playBeep(220, 0.25);
    }
  };

  const handleRevokeAccess = () => {
    setContactsPermissionGranted(false);
    setAllowNames(false);
    setAllowNumbers(false);
    setAllowAIIntegration(false);
    localStorage.removeItem("contacts_permission_granted");
    playBeep(300, 0.15);
  };

  // Dialpad press
  const handleDialPress = (num: string) => {
    playBeep(440 + num.charCodeAt(0) * 10, 0.1);
    if (dialedNumber.length < 15) {
      setDialedNumber(prev => prev + num);
    }
  };

  // Backspace dial
  const handleDialBackspace = () => {
    playBeep(300, 0.15);
    setDialedNumber(prev => prev.slice(0, -1));
  };

  // Start simulated call
  const startSimulatedCall = (numberOrName: string) => {
    if (!numberOrName.trim()) return;
    
    playBeep(600, 0.3);
    const resolvedContact = PRESET_CONTACTS.find(
      c => c.number === numberOrName || c.name.toLowerCase().includes(numberOrName.toLowerCase())
    );
    
    const displayName = resolvedContact ? resolvedContact.name : "Unknown Number";
    const displayNum = resolvedContact ? resolvedContact.number : numberOrName;

    setActiveCall({
      number: displayNum,
      name: displayName,
      status: "ringing",
      duration: 0
    });

    // Speak or prompt Zoya to acknowledge the call
    onTriggerZoyaAction(`simulate call to ${displayName} (${displayNum})`);

    // Progress call state
    setTimeout(() => {
      setActiveCall(prev => {
        if (prev && prev.status === "ringing") {
          playBeep(880, 0.1);
          return { ...prev, status: "connected" };
        }
        return prev;
      });
    }, 4000);
  };

  // Handle calling duration timer
  useEffect(() => {
    if (activeCall && activeCall.status === "connected") {
      callTimerRef.current = setInterval(() => {
        setActiveCall(prev => {
          if (prev) {
            return { ...prev, duration: prev.duration + 1 };
          }
          return prev;
        });
      }, 1000);
    } else {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    }

    return () => {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, [activeCall?.status]);

  // End Call
  const endCall = () => {
    playBeep(250, 0.4);
    if (activeCall) {
      setActiveCall(prev => prev ? { ...prev, status: "ended" } : null);
      onTriggerZoyaAction(`ended call with ${activeCall.name}`);
      setTimeout(() => {
        setActiveCall(null);
      }, 1500);
    }
  };

  // Send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageRecipient.trim() || !messageText.trim()) return;

    const resolvedContact = PRESET_CONTACTS.find(
      c => c.number === messageRecipient || c.name.toLowerCase().includes(messageRecipient.toLowerCase())
    );
    const displayName = resolvedContact ? resolvedContact.name : messageRecipient;

    // Add to local logs
    const newMsg = {
      id: Date.now().toString(),
      to: displayName,
      text: messageText,
      type: messageType,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setSentMessages(prev => [newMsg, ...prev]);

    // Trigger action through Zoya with custom direct message patterns
    let dmCommand = "";
    if (messageType === "whatsapp") {
      dmCommand = `send whatsapp message to ${displayName} saying ${messageText}`;
    } else if (messageType === "instagram") {
      const cleanUser = displayName.replace(/^@/, "").trim();
      dmCommand = `send instagram DM to @${cleanUser} saying ${messageText}`;
    } else if (messageType === "linkedin") {
      dmCommand = `send linkedin message to ${displayName} saying ${messageText}`;
    } else if (messageType === "twitter") {
      const cleanUser = displayName.replace(/^@/, "").trim();
      dmCommand = `send twitter DM to @${cleanUser} saying ${messageText}`;
    } else {
      dmCommand = `send message to ${displayName} saying: ${messageText}`;
    }

    onTriggerZoyaAction(dmCommand);

    // If external platforms requested, open official direct links
    if (messageType === "whatsapp") {
      const cleanNum = messageRecipient.replace(/[^\d+]/g, "");
      const waUrl = `https://web.whatsapp.com/send?phone=${cleanNum}&text=${encodeURIComponent(messageText)}`;
      setTimeout(() => {
        try {
          window.open(waUrl, "_blank");
        } catch (e) {
          console.error("Failed to open WhatsApp window", e);
        }
      }, 1500);
    } else if (messageType === "instagram") {
      const cleanUser = messageRecipient.replace(/^@/, "").trim();
      const igUrl = cleanUser ? `https://ig.me/m/${cleanUser}` : `https://www.instagram.com/direct/inbox/`;
      setTimeout(() => {
        try {
          window.open(igUrl, "_blank");
        } catch (e) {
          console.error("Failed to open Instagram window", e);
        }
      }, 1500);
    } else if (messageType === "linkedin") {
      const liUrl = `https://www.linkedin.com/messaging/`;
      setTimeout(() => {
        try {
          window.open(liUrl, "_blank");
        } catch (e) {
          console.error("Failed to open LinkedIn window", e);
        }
      }, 1500);
    } else if (messageType === "twitter") {
      const twUrl = `https://x.com/messages`;
      setTimeout(() => {
        try {
          window.open(twUrl, "_blank");
        } catch (e) {
          console.error("Failed to open Twitter/X window", e);
        }
      }, 1500);
    }

    // Reset fields
    setMessageText("");
  };

  // Quick select contact
  const selectContact = (contact: Contact, action: "call" | "message") => {
    if (action === "call") {
      startSimulatedCall(contact.number);
    } else {
      setMessageRecipient(contact.number);
      setActiveTab("message");
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Triggers Microphone Permission Request
  const requestMicPermission = async () => {
    try {
      playBeep(600, 0.15);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setMicPermission("granted");
      playBeep(880, 0.25);
    } catch (e) {
      console.warn("Mic permission denied", e);
      setMicPermission("denied");
      playBeep(220, 0.3);
    }
  };

  // Triggers Camera Permission Request
  const requestCameraPermission = async () => {
    try {
      playBeep(600, 0.15);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      setCameraPermission("granted");
      playBeep(880, 0.25);
    } catch (e) {
      console.warn("Camera permission denied", e);
      setCameraPermission("denied");
      playBeep(220, 0.3);
    }
  };

  // Triggers Geolocation Permission Request
  const requestLocationPermission = () => {
    playBeep(600, 0.15);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationPermission("granted");
        playBeep(880, 0.25);
        onTriggerZoyaAction(`simulate GPS lock at latitude ${position.coords.latitude.toFixed(4)}, longitude ${position.coords.longitude.toFixed(4)}`);
      },
      (error) => {
        console.warn("Location permission denied", error);
        setLocationPermission("denied");
        playBeep(220, 0.3);
      }
    );
  };

  // Triggers Notification Permission Request
  const requestNotificationPermission = async () => {
    playBeep(600, 0.15);
    if (!("Notification" in window)) {
      alert("Notifications are not supported by your browser");
      return;
    }
    try {
      const status = await Notification.requestPermission();
      setNotificationPermission(status);
      if (status === "granted") {
        playBeep(880, 0.25);
        new Notification("Zoya Mobile Companion", {
          body: "System notifications linked successfully! ⚡",
          icon: "https://cdn-icons-png.flaticon.com/512/8132/8132644.png"
        });
      } else {
        playBeep(220, 0.3);
      }
    } catch (e) {
      console.warn("Notification request failed", e);
    }
  };

  // Triggers PWA install
  const triggerPWAInstall = async () => {
    if (!deferredPrompt) return;
    playBeep(800, 0.2);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User choice outcome: ${outcome}`);
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="absolute top-24 bottom-28 left-4 right-4 md:left-12 md:right-auto md:w-[380px] rounded-3xl border border-white/15 bg-[#0a0f12]/85 backdrop-blur-2xl shadow-[0_15px_50px_rgba(0,0,0,0.8)] z-40 overflow-hidden flex flex-col pointer-events-auto"
      id="zoya-mobile-deck"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-violet-950/40 to-pink-950/40">
        <div className="flex items-center gap-2">
          <Smartphone className="text-pink-400 w-5 h-5 animate-pulse" />
          <span className="text-sm font-mono tracking-widest text-pink-300 font-bold uppercase">
            ZOYA MOBILE DECK
          </span>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-all"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Calling Screen Overlay */}
      <AnimatePresence>
        {activeCall && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 bg-[#02070a]/95 z-50 flex flex-col items-center justify-between p-8"
          >
            {/* Caller Identity */}
            <div className="flex flex-col items-center gap-4 mt-12 w-full text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center text-4xl shadow-[0_0_35px_rgba(236,72,153,0.3)] relative">
                <span className="animate-ping absolute inset-0 rounded-full bg-pink-500/20" />
                {activeCall.name.includes("Durgesh") ? "👑" : activeCall.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-serif text-white font-medium tracking-wide">
                  {activeCall.name}
                </h3>
                <p className="text-xs font-mono text-white/40 mt-1">{activeCall.number}</p>
              </div>

              {/* Holographic Status Indicator */}
              <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 mt-4">
                <span className={`w-2 h-2 rounded-full ${
                  activeCall.status === "ringing" ? "bg-amber-400 animate-pulse" :
                  activeCall.status === "connected" ? "bg-emerald-500 animate-ping" : "bg-red-500"
                }`} />
                <span className="text-[10px] font-mono tracking-widest text-white/80 uppercase">
                  {activeCall.status === "ringing" ? "Ringing..." :
                   activeCall.status === "connected" ? `In Call - ${formatDuration(activeCall.duration)}` : "Call Ended"}
                </span>
              </div>
            </div>

            {/* Calling audio spectrum visualizer placeholder */}
            <div className="flex items-center justify-center gap-1.5 h-16 w-full">
              {activeCall.status === "connected" && appState === "speaking" ? (
                [...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [8, Math.random() * 45 + 10, 8] }}
                    transition={{ repeat: Infinity, duration: 0.5 + Math.random() * 0.4, ease: "easeInOut" }}
                    className="w-1 rounded-full bg-gradient-to-t from-violet-500 to-pink-500"
                  />
                ))
              ) : activeCall.status === "connected" ? (
                [...Array(12)].map((_, i) => (
                  <div key={i} className="w-1 h-2 rounded-full bg-pink-500/30" />
                ))
              ) : (
                <span className="text-xs font-mono text-pink-400/60 tracking-wider">Establishing line...</span>
              )}
            </div>

            {/* Call Controls */}
            <div className="flex flex-col items-center gap-8 w-full mb-8">
              {activeCall.status === "connected" && (
                <div className="text-center max-w-xs bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-[10px] font-mono text-pink-400 uppercase tracking-widest mb-1.5">
                    Zoya's Voice Interface
                  </p>
                  <p className="text-xs text-white/80 italic">
                    "Line active. Speak directly to me or watch me roast you over this channel!"
                  </p>
                </div>
              )}

              <button
                onClick={endCall}
                className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white shadow-[0_0_25px_rgba(239,68,68,0.4)] hover:scale-105 active:scale-95 transition-all"
                title="End Call"
              >
                <PhoneOff size={24} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs Menu */}
      <div className="flex border-b border-white/10 bg-[#060b0e]">
        <button
          onClick={() => setActiveTab("apps")}
          className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-mono uppercase tracking-wider transition-colors relative ${
            activeTab === "apps" ? "text-pink-400" : "text-white/50 hover:text-white"
          }`}
        >
          <LayoutGrid size={16} />
          <span>Apps</span>
          {activeTab === "apps" && (
            <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 w-full h-[2px] bg-pink-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("call")}
          className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-mono uppercase tracking-wider transition-colors relative ${
            activeTab === "call" ? "text-pink-400" : "text-white/50 hover:text-white"
          }`}
        >
          <Phone size={16} />
          <span>Call</span>
          {activeTab === "call" && (
            <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 w-full h-[2px] bg-pink-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("message")}
          className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-mono uppercase tracking-wider transition-colors relative ${
            activeTab === "message" ? "text-pink-400" : "text-white/50 hover:text-white"
          }`}
        >
          <MessageSquare size={16} />
          <span>Message</span>
          {activeTab === "message" && (
            <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 w-full h-[2px] bg-pink-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("contacts")}
          className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-mono uppercase tracking-wider transition-colors relative ${
            activeTab === "contacts" ? "text-pink-400" : "text-white/50 hover:text-white"
          }`}
        >
          <Users size={16} />
          <span>Contacts</span>
          {activeTab === "contacts" && (
            <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 w-full h-[2px] bg-pink-500" />
          )}
        </button>
      </div>

      {/* Scrollable Tab Content Container */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide bg-[#04080a]">
        
        {/* TAB: APPS ACCESS LAUNCHER */}
        {activeTab === "apps" && (
          <div className="space-y-4">
            {!selectedApp ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-violet-500/10 to-pink-500/10 border border-white/10 rounded-2xl p-4">
                  <h4 className="text-sm font-sans font-medium text-pink-300 flex items-center gap-1.5 mb-1">
                    <Sparkles size={14} className="animate-pulse" />
                    Zoya's Smart Apps Access
                  </h4>
                  <p className="text-[11px] text-white/60 font-mono">
                    Select an app to execute voice actions, type message and send, search profiles, or launch directly with Zoya's commentary.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: "instagram", name: "Instagram", icon: Instagram, color: "from-pink-600 via-purple-600 to-amber-500", desc: "Browse & Search Profiles" },
                    { id: "youtube", name: "YouTube", icon: Youtube, color: "from-red-600 to-red-500", desc: "Play music or look up video reels" },
                    { id: "spotify", name: "Spotify", icon: Music, color: "from-emerald-600 to-green-500", desc: "Search and play bangers" },
                    { id: "gmail", name: "Gmail", icon: Mail, color: "from-blue-600 to-teal-500", desc: "Open inbox / check spam mail" },
                    { id: "maps", name: "Google Maps", icon: Compass, color: "from-amber-600 to-yellow-500", desc: "Navigate with zero directions" },
                    { id: "twitter", name: "Twitter / X", icon: Twitter, color: "from-sky-600 to-blue-500", desc: "Open Elon's daily drama feed" },
                    { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "from-blue-800 to-indigo-600", desc: "Read some grass-eating stories" },
                    { id: "github", name: "GitHub", icon: Github, color: "from-neutral-700 to-neutral-900", desc: "Inspect green contribution wall" },
                    { id: "whatsapp", name: "WhatsApp", icon: MessageSquare, color: "from-green-600 to-emerald-500", desc: "Quick WhatsApp Web chat" }
                  ].map((app) => {
                    const AppIcon = app.icon;
                    return (
                      <button
                        key={app.id}
                        onClick={() => {
                          playBeep(520, 0.1);
                          setSelectedApp(app.id);
                          setAppSearchQuery("");
                        }}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/30 hover:bg-white/10 transition-all text-center group cursor-pointer"
                      >
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${app.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-all`}>
                          <AppIcon size={20} />
                        </div>
                        <span className="text-[11px] font-sans font-medium text-white/90 mt-2 truncate w-full">
                          {app.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Installation (PWA) Console */}
                <div className="bg-[#020507] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-pink-500" />
                  
                  <div className="flex items-center gap-2">
                    <Download size={16} className="text-pink-400" />
                    <span className="text-xs font-mono font-bold tracking-widest text-white uppercase">Install Zoya on Mobile</span>
                  </div>

                  <p className="text-[10px] text-white/50 leading-relaxed font-sans">
                    Run Zoya as a pure native mobile app in standalone full-screen mode, with no browser search bars.
                  </p>

                  {/* Android / Desktop install trigger */}
                  {isInstallable && deferredPrompt ? (
                    <button
                      onClick={triggerPWAInstall}
                      className="w-full py-2.5 bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white rounded-xl text-xs font-mono font-bold tracking-widest uppercase shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
                    >
                      <Download size={14} />
                      <span>Install Direct Option</span>
                    </button>
                  ) : isAlreadyInstalled ? (
                    <div className="py-2 px-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-mono flex items-center justify-center gap-1.5">
                      <CheckCircle size={14} />
                      <span>ALREADY INSTALLED & ACTIVE ON MOBILE</span>
                    </div>
                  ) : (
                    /* General Instructions for PWA installation (universal or iOS) */
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-left">
                      <p className="text-[10px] text-pink-300 font-bold mb-1.5 uppercase tracking-wide">Standard/iOS Safari Manual Setup:</p>
                      <ol className="text-[9px] text-white/50 list-decimal pl-3.5 space-y-1 font-sans">
                        <li>Tap the <strong className="text-white/80">Share button (📤)</strong> at the bottom of Safari or browser controls.</li>
                        <li>Scroll down and select <strong className="text-white/80">"Add to Home Screen" (➕)</strong>.</li>
                        <li>Click <strong className="text-white/80">"Add"</strong> in the top-right corner. It will lock into your mobile screen!</li>
                      </ol>
                    </div>
                  )}
                </div>

                {/* Core Mobile System Access Permissions (Real-time controls) */}
                <div className="bg-[#020507] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden bg-black/40">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />
                  
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-cyan-400" />
                    <span className="text-xs font-mono font-bold tracking-widest text-white uppercase">Mobile Access Permissions</span>
                  </div>

                  <p className="text-[10px] text-white/50 leading-relaxed font-sans">
                    Toggle device modules to grant Zoya real hardware access. Permissions are fully sandboxed and direct.
                  </p>

                  <div className="space-y-2.5 mt-1">
                    {/* Microphone Access */}
                    <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-violet-500/10 rounded-lg text-violet-400 border border-violet-500/20">
                          <Mic size={14} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-white block">Microphone Node</span>
                          <span className="text-[9px] text-white/40 block font-mono capitalize">Status: {micPermission}</span>
                        </div>
                      </div>
                      <button
                        onClick={requestMicPermission}
                        className={`px-3 py-1 text-[9px] font-mono rounded-lg transition-all border ${
                          micPermission === "granted"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                        }`}
                      >
                        {micPermission === "granted" ? "ALLOWED" : "AUTHORIZE"}
                      </button>
                    </div>

                    {/* Camera Access */}
                    <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-pink-500/10 rounded-lg text-pink-400 border border-pink-500/20">
                          <Camera size={14} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-white block">Video Camera Feed</span>
                          <span className="text-[9px] text-white/40 block font-mono capitalize">Status: {cameraPermission}</span>
                        </div>
                      </div>
                      <button
                        onClick={requestCameraPermission}
                        className={`px-3 py-1 text-[9px] font-mono rounded-lg transition-all border ${
                          cameraPermission === "granted"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                        }`}
                      >
                        {cameraPermission === "granted" ? "ALLOWED" : "AUTHORIZE"}
                      </button>
                    </div>

                    {/* GPS Geolocation Access */}
                    <div className="flex items-center justify-between bg-[#020507] border border-white/5 rounded-xl p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
                          <MapPin size={14} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-white block">GPS Geolocation</span>
                          <span className="text-[9px] text-white/40 block font-mono capitalize">Status: {locationPermission}</span>
                        </div>
                      </div>
                      <button
                        onClick={requestLocationPermission}
                        className={`px-3 py-1 text-[9px] font-mono rounded-lg transition-all border ${
                          locationPermission === "granted"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                        }`}
                      >
                        {locationPermission === "granted" ? "GPS LINKED" : "AUTHORIZE"}
                      </button>
                    </div>

                    {/* Push Notifications Access */}
                    <div className="flex items-center justify-between bg-[#020507] border border-white/5 rounded-xl p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20">
                          <Bell size={14} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-white block">System Alerts & Push</span>
                          <span className="text-[9px] text-white/40 block font-mono capitalize">Status: {notificationPermission}</span>
                        </div>
                      </div>
                      <button
                        onClick={requestNotificationPermission}
                        className={`px-3 py-1 text-[9px] font-mono rounded-lg transition-all border ${
                          notificationPermission === "granted"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                        }`}
                      >
                        {notificationPermission === "granted" ? "ACTIVE" : "AUTHORIZE"}
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                {/* Selected App Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        playBeep(350, 0.1);
                        setSelectedApp(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-mono text-white/60 hover:text-white transition-all"
                    >
                      ← Back
                    </button>
                    <span className="text-sm font-sans font-semibold text-pink-300 capitalize">
                      {selectedApp} Access
                    </span>
                  </div>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                {/* Specific App Actions */}
                {selectedApp === "instagram" && (
                  <div className="space-y-4">
                    <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-pink-400">
                        <Instagram size={20} />
                        <span className="text-xs font-mono font-bold tracking-widest uppercase">INSTAGRAM PORTAL</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                          Search User Profile or Hashtag
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-pink-400 font-bold text-sm">@</span>
                          <input
                            type="text"
                            value={appSearchQuery}
                            onChange={(e) => setAppSearchQuery(e.target.value)}
                            placeholder="username (e.g. durgesh, zendaya)"
                            className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500/50 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <button
                          onClick={() => {
                            if (!appSearchQuery.trim()) return;
                            playBeep(600, 0.2);
                            onTriggerZoyaAction(`search instagram for @${appSearchQuery.trim()}`);
                          }}
                          disabled={!appSearchQuery.trim()}
                          className="py-2 px-3 bg-gradient-to-r from-violet-500 to-pink-500 text-white rounded-xl text-xs font-mono font-bold tracking-wider hover:opacity-90 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-1"
                        >
                          <Search size={12} />
                          <span>Search Profile</span>
                        </button>

                        <button
                          onClick={() => {
                            playBeep(440, 0.15);
                            onTriggerZoyaAction(`open instagram`);
                          }}
                          className="py-2 px-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-mono font-bold tracking-wider active:scale-95 transition-all flex items-center justify-center gap-1"
                        >
                          <ExternalLink size={12} />
                          <span>Launch Feed</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-center p-3 border border-dashed border-white/10 rounded-xl text-white/40 text-[10px] font-mono">
                      Zoya says: "Type any username above to inspect their profile. I promise to critique their follower-to-following ratio!"
                    </div>
                  </div>
                )}

                {selectedApp === "youtube" && (
                  <div className="space-y-4">
                    <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-red-500">
                        <Youtube size={20} />
                        <span className="text-xs font-mono font-bold tracking-widest uppercase">YOUTUBE LAUNCHER</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                          Search video, song, or creator
                        </label>
                        <input
                          type="text"
                          value={appSearchQuery}
                          onChange={(e) => setAppSearchQuery(e.target.value)}
                          placeholder="What would you like to play?"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500/50"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <button
                          onClick={() => {
                            if (!appSearchQuery.trim()) return;
                            playBeep(600, 0.2);
                            onTriggerZoyaAction(`play ${appSearchQuery.trim()} on youtube`);
                          }}
                          disabled={!appSearchQuery.trim()}
                          className="py-2 px-3 bg-red-600 text-white rounded-xl text-xs font-mono font-bold tracking-wider hover:bg-red-700 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-1"
                        >
                          <Youtube size={12} fill="currentColor" />
                          <span>Play Video</span>
                        </button>

                        <button
                          onClick={() => {
                            playBeep(440, 0.15);
                            onTriggerZoyaAction(`open youtube`);
                          }}
                          className="py-2 px-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-mono font-bold tracking-wider active:scale-95 transition-all flex items-center justify-center gap-1"
                        >
                          <ExternalLink size={12} />
                          <span>Open YT Home</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {selectedApp === "spotify" && (
                  <div className="space-y-4">
                    <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Music size={20} />
                        <span className="text-xs font-mono font-bold tracking-widest uppercase">SPOTIFY SEARCH</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                          Search artist, album or track
                        </label>
                        <input
                          type="text"
                          value={appSearchQuery}
                          onChange={(e) => setAppSearchQuery(e.target.value)}
                          placeholder="e.g. Diljit Dosanjh, A.R. Rahman"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500/50"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!appSearchQuery.trim()) return;
                          playBeep(600, 0.2);
                          onTriggerZoyaAction(`search ${appSearchQuery.trim()} on spotify`);
                        }}
                        disabled={!appSearchQuery.trim()}
                        className="w-full py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-mono font-bold tracking-wider hover:bg-emerald-600 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Music size={12} fill="currentColor" />
                        <span>Search Spotify</span>
                      </button>
                    </div>
                  </div>
                )}

                {selectedApp === "maps" && (
                  <div className="space-y-4">
                    <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-amber-500">
                        <Compass size={20} />
                        <span className="text-xs font-mono font-bold tracking-widest uppercase">GOOGLE MAPS</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                          Search location address
                        </label>
                        <input
                          type="text"
                          value={appSearchQuery}
                          onChange={(e) => setAppSearchQuery(e.target.value)}
                          placeholder="e.g. Taj Mahal, Connaught Place"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500/50"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!appSearchQuery.trim()) return;
                          playBeep(600, 0.2);
                          onTriggerZoyaAction(`open maps to ${appSearchQuery.trim()}`);
                        }}
                        disabled={!appSearchQuery.trim()}
                        className="w-full py-2.5 bg-amber-500 text-black font-semibold rounded-xl text-xs font-mono tracking-wider hover:bg-amber-600 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Compass size={12} />
                        <span>Find on Google Maps</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Direct launchers with custom sassy labels for other apps */}
                {["gmail", "twitter", "linkedin", "github", "whatsapp"].includes(selectedApp) && (
                  <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col gap-4 text-center">
                    <p className="text-xs text-white/80">
                      Let Zoya handle your access to <span className="text-pink-300 font-semibold capitalize">{selectedApp}</span> with her sassy commentary.
                    </p>

                    <button
                      onClick={() => {
                        playBeep(600, 0.2);
                        onTriggerZoyaAction(`open ${selectedApp}`);
                      }}
                      className="py-3 px-4 bg-gradient-to-r from-violet-500 to-pink-500 text-white rounded-xl text-xs font-mono font-bold tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <ExternalLink size={14} />
                      <span>Sassy App Launch</span>
                    </button>
                  </div>
                )}

              </motion.div>
            )}
          </div>
        )}

        {/* TAB 1: PHONE CALL & DIALPAD */}
        {activeTab === "call" && (
          <div className="h-full flex flex-col justify-between gap-4">
            {/* Dial Screen readout */}
            <div className="bg-[#030608] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-end min-h-[75px] relative group overflow-hidden">
              <span className="absolute top-2 left-3 text-[10px] font-mono text-white/30 uppercase tracking-widest">
                Dialing line
              </span>
              <div className="text-2xl font-mono text-pink-300 font-medium tracking-wider break-all text-right w-full">
                {dialedNumber || <span className="text-white/20">Enter Number...</span>}
              </div>
            </div>

            {/* Custom Interactive Dialpad Grid */}
            <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto w-full">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => (
                <button
                  key={key}
                  onClick={() => handleDialPress(key)}
                  className="aspect-square rounded-full bg-white/5 border border-white/10 text-xl font-mono font-medium hover:bg-white/10 hover:border-pink-500/30 active:scale-90 transition-all flex flex-col items-center justify-center p-0.5"
                >
                  <span className="text-white">{key}</span>
                  {/* Letters indicator under keys like phone */}
                  {key === "2" && <span className="text-[8px] text-white/40">ABC</span>}
                  {key === "3" && <span className="text-[8px] text-white/40">DEF</span>}
                  {key === "4" && <span className="text-[8px] text-white/40">GHI</span>}
                  {key === "5" && <span className="text-[8px] text-white/40">JKL</span>}
                  {key === "6" && <span className="text-[8px] text-white/40">MNO</span>}
                  {key === "7" && <span className="text-[8px] text-white/40">PQRS</span>}
                  {key === "8" && <span className="text-[8px] text-white/40">TUV</span>}
                  {key === "9" && <span className="text-[8px] text-white/40">WXYZ</span>}
                  {key === "0" && <span className="text-[8px] text-white/40">+</span>}
                </button>
              ))}
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-center gap-6 mt-2">
              <button
                onClick={handleDialBackspace}
                disabled={!dialedNumber}
                className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
                title="Delete"
              >
                <CornerDownLeft size={18} className="rotate-180 text-white/80" />
              </button>

              <button
                onClick={() => startSimulatedCall(dialedNumber)}
                disabled={!dialedNumber}
                className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-600 hover:to-teal-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:scale-100 active:scale-95 transition-all"
                title="Call"
              >
                <Phone size={22} fill="currentColor" />
              </button>

              <button
                onClick={() => setDialedNumber("")}
                disabled={!dialedNumber}
                className="p-3 rounded-full bg-white/5 border border-white/10 text-white/60 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 disabled:opacity-40 transition-all"
                title="Clear All"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: SMS & MESSENGER */}
        {activeTab === "message" && (
          <div className="h-full flex flex-col justify-between gap-4">
            
            {/* Form */}
            <form onSubmit={handleSendMessage} className="space-y-3.5">
              {/* Recipient */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-white/40 pl-1">
                  Recipient Number or Name
                </label>
                <input
                  type="text"
                  required
                  value={messageRecipient}
                  onChange={(e) => setMessageRecipient(e.target.value)}
                  placeholder="Enter phone number or select from contacts"
                  className="w-full bg-[#030608] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-pink-500/50"
                />
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-white/40 pl-1">
                  Message Body
                </label>
                <textarea
                  required
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type message to deliver..."
                  className="w-full bg-[#030608] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-pink-500/50 resize-none"
                />
              </div>

              {/* Channel Toggle */}
              <div className="flex flex-col gap-2 bg-white/5 border border-white/10 rounded-xl p-2.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 pl-1">Delivery Channel:</span>
                <div className="grid grid-cols-5 gap-1 bg-black/40 rounded-lg p-0.5 border border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      playBeep(450, 0.1);
                      setMessageType("whatsapp");
                    }}
                    className={`py-1 rounded-md text-[9px] font-mono uppercase transition-all flex flex-col items-center justify-center gap-0.5 ${
                      messageType === "whatsapp" 
                        ? "bg-emerald-500 text-white font-bold" 
                        : "text-white/40 hover:text-white"
                    }`}
                    title="WhatsApp Direct Message"
                  >
                    <MessageSquare size={10} />
                    <span>WA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playBeep(500, 0.1);
                      setMessageType("instagram");
                    }}
                    className={`py-1 rounded-md text-[9px] font-mono uppercase transition-all flex flex-col items-center justify-center gap-0.5 ${
                      messageType === "instagram" 
                        ? "bg-pink-500 text-white font-bold" 
                        : "text-white/40 hover:text-white"
                    }`}
                    title="Instagram Direct Message"
                  >
                    <Instagram size={10} />
                    <span>IG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playBeep(550, 0.1);
                      setMessageType("twitter");
                    }}
                    className={`py-1 rounded-md text-[9px] font-mono uppercase transition-all flex flex-col items-center justify-center gap-0.5 ${
                      messageType === "twitter" 
                        ? "bg-sky-500 text-white font-bold" 
                        : "text-white/40 hover:text-white"
                    }`}
                    title="Twitter / X Direct Message"
                  >
                    <Twitter size={10} />
                    <span>X</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playBeep(600, 0.1);
                      setMessageType("linkedin");
                    }}
                    className={`py-1 rounded-md text-[9px] font-mono uppercase transition-all flex flex-col items-center justify-center gap-0.5 ${
                      messageType === "linkedin" 
                        ? "bg-blue-600 text-white font-bold" 
                        : "text-white/40 hover:text-white"
                    }`}
                    title="LinkedIn Direct Message"
                  >
                    <Linkedin size={10} />
                    <span>LI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playBeep(650, 0.1);
                      setMessageType("sms");
                    }}
                    className={`py-1 rounded-md text-[9px] font-mono uppercase transition-all flex flex-col items-center justify-center gap-0.5 ${
                      messageType === "sms" 
                        ? "bg-violet-500 text-white font-bold" 
                        : "text-white/40 hover:text-white"
                    }`}
                    title="Simulated Local SMS"
                  >
                    <Smartphone size={10} />
                    <span>SMS</span>
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={!messageRecipient.trim() || !messageText.trim()}
                className="w-full py-2.5 bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 disabled:opacity-40 rounded-xl text-xs font-mono uppercase tracking-widest font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <Send size={14} />
                <span>Send Message</span>
              </button>
            </form>

            {/* Outgoing history logs inside terminal */}
            <div className="flex-1 mt-4 border-t border-white/5 pt-3 flex flex-col gap-2 overflow-y-auto max-h-[140px] scrollbar-hide">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/30">
                Outgoing Logs
              </span>
              
              {sentMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-4 text-white/20 gap-1.5 border border-dashed border-white/5 rounded-xl">
                  <ShieldAlert size={16} />
                  <span className="text-[10px] font-mono">No recent messages sent.</span>
                </div>
              ) : (
                sentMessages.map(msg => (
                  <div key={msg.id} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-xs relative flex flex-col gap-1">
                    <div className="flex justify-between items-center border-b border-white/5 pb-1">
                      <span className="font-mono text-pink-300 font-bold truncate pr-2">To: {msg.to}</span>
                      <span className="text-[9px] text-white/40 flex items-center gap-1 shrink-0">
                        <CheckCircle size={10} className="text-emerald-400" />
                        {msg.type.toUpperCase()} @ {msg.timestamp}
                      </span>
                    </div>
                    <p className="text-white/80 italic break-words">{msg.text}</p>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* TAB 3: CONTACTS LIST */}
        {activeTab === "contacts" && (
          <div className="space-y-4">
            {!contactsPermissionGranted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-purple-600" />
                
                <div className="flex flex-col items-center text-center mb-5">
                  <div className="w-14 h-14 rounded-full bg-pink-500/10 flex items-center justify-center mb-3.5 border border-pink-500/20 text-pink-400">
                    <Lock size={28} />
                  </div>
                  <h3 className="text-base font-sans font-bold text-white tracking-wide">
                    Contact Access Restriction
                  </h3>
                  <p className="text-xs text-white/50 leading-relaxed mt-1 max-w-xs">
                    Authorize communication ports and database queries below to unlock your speed-dial contacts.
                  </p>
                </div>

                <div className="space-y-2.5 mb-5">
                  {/* Scope 1 */}
                  <button
                    onClick={handleToggleAllowNames}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      allowNames
                        ? "bg-pink-500/5 border-pink-500/30"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/5"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                      allowNames ? "bg-pink-500 border-pink-400 text-white" : "border-white/20 text-transparent"
                    }`}>
                      <Check size={10} strokeWidth={3} />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-semibold text-white block">
                        Read Contact Profiles
                      </span>
                      <span className="text-[10px] text-white/40 block font-mono">
                        Grant access to names, aliases, and visual avatars.
                      </span>
                    </div>
                  </button>

                  {/* Scope 2 */}
                  <button
                    onClick={handleToggleAllowNumbers}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      allowNumbers
                        ? "bg-pink-500/5 border-pink-500/30"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/5"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                      allowNumbers ? "bg-pink-500 border-pink-400 text-white" : "border-white/20 text-transparent"
                    }`}>
                      <Check size={10} strokeWidth={3} />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-semibold text-white block">
                        Read Communications Port
                      </span>
                      <span className="text-[10px] text-white/40 block font-mono">
                        Grant read access to phone numbers for direct routing.
                      </span>
                    </div>
                  </button>

                  {/* Scope 3 */}
                  <button
                    onClick={handleToggleAllowAI}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      allowAIIntegration
                        ? "bg-pink-500/5 border-pink-500/30"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/5"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                      allowAIIntegration ? "bg-pink-500 border-pink-400 text-white" : "border-white/20 text-transparent"
                    }`}>
                      <Check size={10} strokeWidth={3} />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-semibold text-white block">
                        Zoya AI Coupling
                      </span>
                      <span className="text-[10px] text-white/40 block font-mono">
                        Enable Zoya to parse and speak contact details.
                      </span>
                    </div>
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      playBeep(350, 0.1);
                      setActiveTab("apps");
                    }}
                    className="flex-1 py-2.5 px-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-mono font-medium tracking-wide transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={!(allowNames && allowNumbers && allowAIIntegration)}
                    onClick={handleGrantAccess}
                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-mono font-bold tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      allowNames && allowNumbers && allowAIIntegration
                        ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.2)] hover:scale-[1.01]"
                        : "bg-white/5 text-white/20 cursor-not-allowed"
                    }`}
                  >
                    <ShieldCheck size={13} />
                    <span>Authorize</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {/* Active connection header */}
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-3 flex justify-between items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <div>
                      <p className="text-xs font-bold text-emerald-400 tracking-wide font-sans">
                        Network Link Active
                      </p>
                      <p className="text-[10px] text-white/50 font-mono">
                        Secure contact details authorized
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleRevokeAccess}
                    className="px-2.5 py-1 text-[9px] font-mono border border-white/10 hover:border-red-500/30 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all"
                  >
                    Revoke Access
                  </button>
                </div>

                <div className="flex justify-between items-center px-1 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                    Preconfigured Network
                  </span>
                  <span className="text-[10px] font-mono text-pink-400 flex items-center gap-1">
                    <Sparkles size={10} /> Active lines
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {PRESET_CONTACTS.map((contact) => (
                    <div 
                      key={contact.name}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3 transition-all duration-200"
                    >
                      {/* Left avatar details */}
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl shrink-0">
                          {contact.avatar}
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="text-sm font-sans font-medium text-white tracking-wide truncate">
                            {contact.name}
                          </h4>
                          <p className="text-[10px] font-mono text-white/40 truncate mt-0.5">
                            {contact.role} | {contact.number}
                          </p>
                        </div>
                      </div>

                      {/* Actions right */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => selectContact(contact, "message")}
                          className="p-2 rounded-full bg-white/5 border border-white/5 hover:bg-pink-500/20 hover:border-pink-500/30 text-white/80 hover:text-pink-300 transition-colors"
                          title="Send Message"
                        >
                          <MessageSquare size={14} />
                        </button>
                        <button
                          onClick={() => selectContact(contact, "call")}
                          className="p-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/25 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 transition-colors"
                          title="Place Call"
                        >
                          <Phone size={14} fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </motion.div>
  );
}
