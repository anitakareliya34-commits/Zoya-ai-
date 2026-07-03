import React, { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff, Loader2, Volume2, VolumeX, Keyboard, Send, Trash2, Camera, CameraOff, Smartphone } from "lucide-react";
import { getZoyaResponse, getZoyaAudio, resetZoyaSession } from "./services/geminiService";
import { processCommand } from "./services/commandService";
import { LiveSessionManager } from "./services/liveService";
import Visualizer from "./components/Visualizer";
import PermissionModal from "./components/PermissionModal";
import MobileDeck from "./components/MobileDeck";
import InstagramAccessGuard from "./components/InstagramAccessGuard";
import { playPCM } from "./utils/audioUtils";
import { motion, AnimatePresence } from "motion/react";

type AppState = "idle" | "listening" | "processing" | "speaking";

interface ChatMessage {
  id: string;
  sender: "user" | "zoya";
  text: string;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("zoya_chat_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
    return [];
  });
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
    localStorage.setItem("zoya_chat_history", JSON.stringify(messages));
  }, [messages]);

  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.isMuted = isMuted;
    }
  }, [isMuted]);

  const [showTextInput, setShowTextInput] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isMobileDeckOpen, setIsMobileDeckOpen] = useState(false);

  // Instagram Access Guard Interceptor State
  const [activeInstagramDM, setActiveInstagramDM] = useState<{
    recipient: string;
    message: string;
    url: string;
    actionText: string;
  } | null>(null);

  // Camera State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: "user"
        }
      });
      setCameraStream(stream);
      setIsCameraActive(true);
    } catch (err) {
      console.error("Failed to start camera:", err);
      alert("Could not access camera. Please allow camera permission in your browser.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const toggleCamera = () => {
    if (isCameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, isCameraActive]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  const liveSessionRef = useRef<LiveSessionManager | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let intervalId: any = null;

    if (isSessionActive && isCameraActive && liveSessionRef.current && cameraStream) {
      intervalId = setInterval(() => {
        const video = videoRef.current;
        if (!video || video.paused || video.ended || !video.videoWidth) return;

        if (!canvasRef.current) {
          canvasRef.current = document.createElement("canvas");
        }
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = 320;
        canvas.height = 240;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        try {
          const dataUrl = canvas.toDataURL("image/jpeg", 0.5);
          const base64Data = dataUrl.split(",")[1];
          if (base64Data && liveSessionRef.current) {
            liveSessionRef.current.sendVideo(base64Data);
          }
        } catch (e) {
          console.error("Frame capture failed", e);
        }
      }, 1000); // 1 FPS
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isSessionActive, isCameraActive, cameraStream]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, appState]);

  const handleTextCommand = useCallback(async (finalTranscript: string) => {
    if (!finalTranscript.trim()) {
      setAppState("idle");
      return;
    }

    setMessages((prev) => [...prev, { id: Date.now().toString(), sender: "user", text: finalTranscript }]);
    
    // If live session is active, send text through it
    if (isSessionActive && liveSessionRef.current) {
      liveSessionRef.current.sendText(finalTranscript);
      return;
    }

    setAppState("processing");

    // 1. Check for browser commands
    const commandResult = processCommand(finalTranscript);

    let responseText = "";

    if (commandResult.isBrowserAction) {
      if (commandResult.isInstagramDM) {
        setAppState("idle");
        setActiveInstagramDM({
          recipient: commandResult.instagramRecipient || "direct",
          message: commandResult.instagramMessage || "",
          url: commandResult.url || "https://www.instagram.com/direct/inbox/",
          actionText: commandResult.action
        });
        return;
      }

      responseText = commandResult.action;
      setMessages((prev) => [...prev, { id: Date.now().toString() + "-z", sender: "zoya", text: responseText }]);
      
      if (!isMuted) {
        setAppState("speaking");
        const audioBase64 = await getZoyaAudio(responseText);
        if (audioBase64) {
          await playPCM(audioBase64);
        }
      }

      setAppState("idle");

      setTimeout(() => {
        if (commandResult.url) {
          try {
            window.open(commandResult.url, "_blank");
          } catch (e) {
            console.error("Window open failed", e);
          }
        }
      }, 1500);
    } else {
      // 2. General Chit-Chat via Gemini
      responseText = await getZoyaResponse(finalTranscript, messagesRef.current);
      setMessages((prev) => [...prev, { id: Date.now().toString() + "-z", sender: "zoya", text: responseText }]);
      
      if (!isMuted) {
        setAppState("speaking");
        const audioBase64 = await getZoyaAudio(responseText);
        if (audioBase64) {
          await playPCM(audioBase64);
        }
      }
      setAppState("idle");
    }
  }, [isMuted, isSessionActive]);

  const confirmInstagramDM = useCallback(async () => {
    if (!activeInstagramDM) return;
    const { actionText, url } = activeInstagramDM;
    
    // Clear state first to close guard
    setActiveInstagramDM(null);

    setMessages((prev) => [...prev, { id: Date.now().toString() + "-z", sender: "zoya", text: actionText }]);
    
    if (!isMuted) {
      setAppState("speaking");
      const audioBase64 = await getZoyaAudio(actionText);
      if (audioBase64) {
        await playPCM(audioBase64);
      }
    }
    setAppState("idle");

    try {
      window.open(url, "_blank");
    } catch (e) {
      console.error("Window open failed for Instagram URL:", url, e);
    }
  }, [activeInstagramDM, isMuted]);

  const cancelInstagramDM = useCallback(() => {
    setActiveInstagramDM(null);
    setMessages((prev) => [...prev, { 
      id: Date.now().toString() + "-z", 
      sender: "zoya", 
      text: "Instagram direct message access rejected by user. Flow canceled! 🤐" 
    }]);
  }, []);

  useEffect(() => {
    return () => {
      if (liveSessionRef.current) {
        liveSessionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = async () => {
    if (isSessionActive) {
      setIsSessionActive(false);
      if (liveSessionRef.current) {
        liveSessionRef.current.stop();
        liveSessionRef.current = null;
      }
      setAppState("idle");
      resetZoyaSession();
    } else {
      try {
        setIsSessionActive(true);
        resetZoyaSession();
        
        const session = new LiveSessionManager();
        session.isMuted = isMuted;
        liveSessionRef.current = session;
        
        session.onStateChange = (state) => {
          setAppState(state);
        };
        
        session.onMessage = (sender, text) => {
          setMessages((prev) => [...prev, { id: Date.now().toString() + "-" + sender, sender, text }]);
        };
        
        session.onCommand = (url) => {
          setTimeout(() => {
            window.open(url, "_blank");
          }, 1000);
        };

        await session.start();
      } catch (e) {
        console.error("Failed to start session", e);
        setShowPermissionModal(true);
        setIsSessionActive(false);
        setAppState("idle");
      }
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    
    handleTextCommand(textInput);
    setTextInput("");
  };

  return (
    <div className="h-[100dvh] w-screen bg-[#050505] text-white flex flex-col items-center justify-between font-sans relative overflow-hidden m-0 p-0">
      {showPermissionModal && (
        <PermissionModal 
          onClose={() => setShowPermissionModal(false)} 
        />
      )}

      <AnimatePresence>
        {isMobileDeckOpen && (
          <MobileDeck 
            isOpen={isMobileDeckOpen} 
            onClose={() => setIsMobileDeckOpen(false)} 
            onTriggerZoyaAction={handleTextCommand} 
            appState={appState} 
          />
        )}

        {activeInstagramDM && (
          <InstagramAccessGuard
            recipient={activeInstagramDM.recipient}
            message={activeInstagramDM.message}
            onConfirm={confirmInstagramDM}
            onCancel={cancelInstagramDM}
          />
        )}
      </AnimatePresence>

      {/* Cinematic Background Gradients */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-pink-900/20 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 w-full flex justify-between items-center z-20 shrink-0 px-6 py-4 md:px-12 md:py-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 flex items-center justify-center font-bold text-sm">
            Z
          </div>
          <h1 className="text-xl font-serif font-medium tracking-wide opacity-90">Zoya</h1>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={() => {
                if (confirm("Are you sure you want to clear the chat history?")) {
                  setMessages([]);
                  resetZoyaSession();
                }
              }}
              className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 hover:text-red-400 transition-colors border border-white/10 pointer-events-auto"
              title="Clear Chat History"
            >
              <Trash2 size={18} className="opacity-70" />
            </button>
          )}
          <button
            onClick={() => setIsMobileDeckOpen(!isMobileDeckOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono tracking-widest transition-all duration-300 pointer-events-auto ${
              isMobileDeckOpen
                ? "bg-violet-500/20 text-violet-300 border-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.25)]"
                : "bg-white/5 text-white/70 border border-white/10 hover:bg-white/10"
            }`}
            title={isMobileDeckOpen ? "Close Mobile Deck" : "Open Mobile Deck"}
          >
            <Smartphone size={14} className={isMobileDeckOpen ? "animate-pulse text-violet-400" : ""} />
            <span className="max-sm:hidden">MOBILE DECK</span>
          </button>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10 pointer-events-auto"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX size={18} className="opacity-70" />
            ) : (
              <Volume2 size={18} className="opacity-70" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content - Visualizer & Chat */}
      <main className="absolute inset-0 flex flex-row items-center justify-between w-full h-full z-10 overflow-hidden pt-20 pb-24 px-4 md:px-12 pointer-events-none">
        
        {/* Left Column: Zoya Status */}
        <div className="flex w-[30%] lg:w-[25%] h-full flex-col justify-center gap-4 z-10">
          <div className="h-6">
            <AnimatePresence>
              {appState === "processing" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-2 text-cyan-300/80 text-sm md:text-base italic font-serif"
                >
                  <Loader2 size={16} className="animate-spin" />
                  Replying...
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Center Visualizer (Fixed Full Screen Background) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <Visualizer state={appState} />
        </div>

        {/* Right Column: User Status & Camera Stream */}
        <div className="flex w-[30%] lg:w-[25%] h-full flex-col justify-center gap-6 z-10 pointer-events-auto">
          <div className="h-6 flex justify-end">
            <AnimatePresence>
              {appState === "listening" && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 text-violet-300/80 text-sm md:text-base italic"
                >
                  <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
                  Listening...
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {isCameraActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 50 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 50 }}
                className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-pink-500/30 bg-black/40 backdrop-blur-md shadow-[0_0_25px_rgba(236,72,153,0.15)] relative flex items-center justify-center group"
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                
                {/* HUD Overlay details */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 pointer-events-none">
                  <span className="text-[10px] font-mono text-pink-400 uppercase tracking-widest bg-black/50 px-2 py-0.5 rounded-full w-fit">
                    Camera Live
                  </span>
                  {isSessionActive && (
                    <div className="flex items-center gap-1.5 self-end">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                      <span className="text-[10px] font-mono text-white/70">Streaming @ 1 FPS</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Controls */}
      <footer className="absolute bottom-0 left-0 w-full flex flex-col items-center justify-center pb-6 md:pb-8 z-20 shrink-0 gap-4">
        {/* Holographic Captions / Subtitles */}
        {messages.length > 0 && (
          <AnimatePresence mode="wait">
            {(() => {
              const lastMsg = messages[messages.length - 1];
              return (
                <motion.div
                  key={lastMsg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="max-w-xl mx-4 px-6 py-3 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 text-center mb-1 shadow-[0_0_15px_rgba(0,0,0,0.5)] pointer-events-auto"
                >
                  <p className="text-[10px] font-mono text-white/40 mb-1 uppercase tracking-[0.2em]">
                    {lastMsg.sender === "zoya" ? "Zoya" : "You"}
                  </p>
                  <p className={`text-sm md:text-base font-medium ${lastMsg.sender === "zoya" ? "text-pink-300" : "text-violet-300"}`}>
                    {lastMsg.text}
                  </p>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        )}

        <AnimatePresence>
          {showTextInput && (
            <motion.form 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onSubmit={handleTextSubmit}
              className="w-full max-w-md flex items-center gap-2 bg-white/5 border border-white/10 rounded-full p-1 pl-4 backdrop-blur-md shadow-2xl pointer-events-auto"
            >
              <input 
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type a message to Zoya..."
                className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/30 text-sm"
                autoFocus
              />
              <button 
                type="submit"
                disabled={!textInput.trim()}
                className="p-2 rounded-full bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:hover:bg-violet-500 transition-colors"
              >
                <Send size={16} />
              </button>
            </motion.form>
          )}
        </AnimatePresence>
 
        <div className="flex items-center gap-4">
          {/* Mobile Deck Toggle Button */}
          <button
            onClick={() => setIsMobileDeckOpen(!isMobileDeckOpen)}
            className={`
              p-4 rounded-full border transition-all duration-300 shadow-2xl pointer-events-auto hover:scale-105
              ${
                isMobileDeckOpen
                  ? "bg-violet-500/20 text-violet-400 border-violet-500/50 hover:bg-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                  : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
              }
            `}
            title={isMobileDeckOpen ? "Close Mobile Deck" : "Open Mobile Deck (Calling & Messaging)"}
          >
            <Smartphone size={20} className={isMobileDeckOpen ? "animate-pulse" : "opacity-70"} />
          </button>

          {/* Camera Toggle Button */}
          <button
            onClick={toggleCamera}
            className={`
              p-4 rounded-full border transition-all duration-300 shadow-2xl pointer-events-auto hover:scale-105
              ${
                isCameraActive
                  ? "bg-pink-500/20 text-pink-400 border-pink-500/50 hover:bg-pink-500/30"
                  : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
              }
            `}
            title={isCameraActive ? "Turn Camera Off" : "Turn Camera On"}
          >
            {isCameraActive ? <Camera size={20} /> : <CameraOff size={20} className="opacity-70" />}
          </button>

          <button
            onClick={toggleListening}
            className={`
              group relative flex items-center gap-3 px-8 py-4 rounded-full font-medium tracking-wide transition-all duration-300 shadow-2xl pointer-events-auto
              ${
                isSessionActive
                  ? "bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30"
                  : "bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:scale-105"
              }
            `}
          >
            {isSessionActive ? (
              <>
                <MicOff size={20} />
                <span>End Session</span>
              </>
            ) : (
              <>
                <Mic size={20} className="group-hover:animate-bounce" />
                <span>Start Session</span>
              </>
            )}
          </button>
          
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            className={`
              p-4 rounded-full border transition-all duration-300 shadow-2xl pointer-events-auto hover:scale-105
              ${
                showTextInput
                  ? "bg-violet-500/20 text-violet-400 border-violet-500/50 hover:bg-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                  : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
              }
            `}
            title={showTextInput ? "Close Chat Input" : "Open Chat Input (Type message)"}
          >
            <Keyboard size={20} className={showTextInput ? "animate-pulse" : "opacity-70"} />
          </button>
        </div>
      </footer>
    </div>
  );
}
