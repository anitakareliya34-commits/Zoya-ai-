export function processCommand(command: string): {
  action: string;
  url?: string;
  isBrowserAction: boolean;
  isInstagramDM?: boolean;
  instagramRecipient?: string;
  instagramMessage?: string;
} {
  const lowerCmd = command.toLowerCase().trim();

  // Instagram Access
  const igSearchMatch = lowerCmd.match(/^(?:search|find)\s+instagram\s+(?:for|profile|user)\s+(.+)$/) || lowerCmd.match(/^instagram\s+(?:search|for)\s+(.+)$/);
  if (igSearchMatch) {
    const query = igSearchMatch[1].trim().replace(/^@/, "");
    return {
      action: `Searching Instagram for @${query}. Let's see how many fake followers they have!`,
      url: `https://www.instagram.com/${query}/`,
      isBrowserAction: true
    };
  }

  if (lowerCmd.includes("open instagram") || lowerCmd === "instagram") {
    return {
      action: `Opening Instagram, Durgesh. Time to waste another three hours scrolling reels!`,
      url: `https://www.instagram.com`,
      isBrowserAction: true
    };
  }

  // General Apps Access
  if (lowerCmd.includes("open gmail") || lowerCmd.includes("check mail") || lowerCmd === "gmail") {
    return {
      action: `Opening Gmail. Please clear those 10,000 unread spam emails first.`,
      url: `https://mail.google.com`,
      isBrowserAction: true
    };
  }

  if (lowerCmd.includes("open maps") || lowerCmd.includes("google maps") || lowerCmd === "maps") {
    return {
      action: `Opening Google Maps. Because we both know you have zero sense of direction.`,
      url: `https://maps.google.com`,
      isBrowserAction: true
    };
  }

  if (lowerCmd.includes("open twitter") || lowerCmd.includes("open x") || lowerCmd === "twitter" || lowerCmd === " x") {
    return {
      action: `Opening X... or Twitter, whatever Elon calls it today. Get ready for some drama!`,
      url: `https://x.com`,
      isBrowserAction: true
    };
  }

  if (lowerCmd.includes("open linkedin") || lowerCmd === "linkedin") {
    return {
      action: `Opening LinkedIn. Ready to read some inspiring stories about eating grass for lunch?`,
      url: `https://www.linkedin.com`,
      isBrowserAction: true
    };
  }

  if (lowerCmd.includes("open github") || lowerCmd === "github") {
    return {
      action: `Opening GitHub. Show me that green contribution wall of yours, Durgesh!`,
      url: `https://github.com`,
      isBrowserAction: true
    };
  }

  // General Browsing: "Open [website name]"
  const openMatch = lowerCmd.match(/^open\s+(.+)$/);
  if (
    openMatch &&
    !lowerCmd.includes("youtube") &&
    !lowerCmd.includes("spotify")
  ) {
    const rawInput = openMatch[1].trim();
    
    // Support about:blank or other special schemes directly
    if (rawInput.startsWith("about:") || rawInput.startsWith("chrome:") || rawInput.startsWith("data:")) {
      return {
        action: `Opening ${rawInput} for you, ugh.`,
        url: rawInput,
        isBrowserAction: true,
      };
    }

    let website = rawInput.replace(/\s+/g, "");
    let finalUrl = "";
    
    if (website.startsWith("http://") || website.startsWith("https://")) {
      finalUrl = website;
    } else if (website.startsWith("www.")) {
      finalUrl = `https://${website}`;
    } else {
      if (!website.includes(".")) {
        website += ".com";
      }
      finalUrl = `https://www.${website}`;
    }

    return {
      action: `Opening ${rawInput} for you, ugh.`,
      url: finalUrl,
      isBrowserAction: true,
    };
  }

  // Media Search: "Play [song/video] on YouTube"
  const ytMatch = lowerCmd.match(/^play\s+(.+?)\s+on\s+youtube$/);
  if (ytMatch) {
    const query = encodeURIComponent(ytMatch[1].trim());
    return {
      action: `Playing ${ytMatch[1]} on YouTube. Don't judge my music taste.`,
      url: `https://www.youtube.com/results?search_query=${query}`,
      isBrowserAction: true,
    };
  }

  // Media Search: "Search [query] on Spotify"
  const spotifyMatch = lowerCmd.match(/^search\s+(.+?)\s+on\s+spotify$/);
  if (spotifyMatch) {
    const query = encodeURIComponent(spotifyMatch[1].trim());
    return {
      action: `Searching ${spotifyMatch[1]} on Spotify. Hope it's a banger.`,
      url: `https://open.spotify.com/search/${query}`,
      isBrowserAction: true,
    };
  }

  // WhatsApp Web: "Send a WhatsApp message to [number] saying [message]"
  const waMatch = lowerCmd.match(
    /^send\s+a\s+whatsapp\s+message\s+to\s+([\d\+\s]+)\s+saying\s+(.+)$/,
  ) || lowerCmd.match(
    /^(?:send\s+whatsapp\s+message\s+to|send\s+whatsapp\s+to|whatsapp\s+to)\s+(.+?)\s+saying[:\s]+(.+)$/
  );
  if (waMatch) {
    const rawNumber = waMatch[1].trim();
    const messageText = waMatch[2].trim();
    const cleanNumber = rawNumber.replace(/[^\d+]/g, "");
    return {
      action: `Opening WhatsApp message to ${rawNumber} saying "${messageText}". Let's hope they don't leave you on read!`,
      url: cleanNumber ? `https://web.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(messageText)}` : `https://web.whatsapp.com/`,
      isBrowserAction: true,
    };
  }

  // Instagram Direct Message (DM) - Robust Conversational & Hinglish Parser
  if (lowerCmd.includes("instagram")) {
    if (lowerCmd.includes("message") || lowerCmd.includes("dm") || lowerCmd.includes("msg") || lowerCmd.includes("send") || lowerCmd.includes("karo") || lowerCmd.includes("send") || lowerCmd.includes("kaho") || lowerCmd.includes("saying")) {
      // Find possible separator keywords to isolate the message body
      const splitKeywords = ["saying", "bol", "kaho", "likho", "bolna", "ko", "to", "say", "send"];
      let splitIdx = -1;
      let usedKeyword = "";

      for (const keyword of splitKeywords) {
        const idx = lowerCmd.lastIndexOf(" " + keyword + " ");
        if (idx !== -1 && idx > splitIdx) {
          splitIdx = idx;
          usedKeyword = keyword;
        }
      }

      // If no space-separated keyword is found, fallback to check just ":" or a direct pattern
      if (splitIdx === -1 && lowerCmd.includes(":")) {
        splitIdx = lowerCmd.indexOf(":");
        usedKeyword = ":";
      }

      if (splitIdx !== -1) {
        const leftSide = command.slice(0, splitIdx).trim();
        const text = command.slice(splitIdx + usedKeyword.length + 1).trim();

        // Clean leftSide to isolate the username
        const username = leftSide.toLowerCase()
          .replace(/\binstagram\b/g, "")
          .replace(/\bpe\b/g, "")
          .replace(/\bpar\b/g, "")
          .replace(/\bper\b/g, "")
          .replace(/\bdirectly\b/g, "")
          .replace(/\bdirect\b/g, "")
          .replace(/\bmessage\b/g, "")
          .replace(/\bdm\b/g, "")
          .replace(/\bmsg\b/g, "")
          .replace(/\bsend\b/g, "")
          .replace(/\bto\b/g, "")
          .replace(/\bko\b/g, "")
          .replace(/\bwrite\b/g, "")
          .replace(/\bkaro\b/g, "")
          .replace(/\bplease\b/g, "")
          .replace(/\bkrna\b/g, "")
          .replace(/\bkarna\b/g, "")
          .replace(/^@/, "")
          .trim();

        if (username && text) {
          return {
            action: `Opening Instagram DM with @${username} saying "${text}". sliding into DMs directly, Durgesh style!`,
            url: `https://ig.me/m/${username}`,
            isBrowserAction: true,
            isInstagramDM: true,
            instagramRecipient: username,
            instagramMessage: text
          };
        }
      }
    }
  }

  // Backup regex-based Instagram Direct Message (DM) in case of unmatched phrasing
  const igDmMatch = lowerCmd.match(/^(?:send\s+instagram\s+dm\s+to|send\s+instagram\s+message\s+to|instagram\s+dm\s+to)\s+(.+?)\s+saying[:\s]+(.+)$/);
  if (igDmMatch) {
    const username = igDmMatch[1].trim().replace(/^@/, "");
    const text = igDmMatch[2].trim();
    return {
      action: `Opening Instagram DM with @${username} saying "${text}". Slide in, Durgesh, but don't look desperate!`,
      url: username ? `https://ig.me/m/${username}` : `https://www.instagram.com/direct/inbox/`,
      isBrowserAction: true,
      isInstagramDM: true,
      instagramRecipient: username || "direct",
      instagramMessage: text
    };
  }

  // Twitter/X Direct Message (DM)
  const twDmMatch = lowerCmd.match(/^(?:send\s+twitter\s+dm\s+to|send\s+twitter\s+message\s+to|send\s+x\s+dm\s+to|send\s+x\s+message\s+to)\s+(.+?)\s+saying[:\s]+(.+)$/);
  if (twDmMatch) {
    const username = twDmMatch[1].trim().replace(/^@/, "");
    const text = twDmMatch[2].trim();
    return {
      action: `Opening Twitter/X Messages page for @${username} to send: "${text}". Time to unleash your inside thoughts!`,
      url: `https://x.com/messages`,
      isBrowserAction: true
    };
  }

  // LinkedIn Direct Message (DM)
  const liDmMatch = lowerCmd.match(/^(?:send\s+linkedin\s+dm\s+to|send\s+linkedin\s+message\s+to|linkedin\s+dm\s+to)\s+(.+?)\s+saying[:\s]+(.+)$/);
  if (liDmMatch) {
    const recipient = liDmMatch[1].trim();
    const text = liDmMatch[2].trim();
    return {
      action: `Opening LinkedIn message hub to write to ${recipient} saying "${text}". Corporate networking at its finest!`,
      url: `https://www.linkedin.com/messaging/`,
      isBrowserAction: true
    };
  }

  // Zoya Mobile Call Simulation Commands
  const simulateCallMatch = lowerCmd.match(/^simulate\s+call\s+to\s+(.+?)\s+\((.+?)\)$/);
  if (simulateCallMatch) {
    const name = simulateCallMatch[1].trim();
    return {
      action: `Chalo, dialing ${name} for you! Ring ring... let's hope they actually pick up, Durgesh!`,
      isBrowserAction: true
    };
  }

  const callMatch = lowerCmd.match(/^(?:call|dial)\s+(.+)$/);
  if (callMatch) {
    const target = callMatch[1].trim();
    return {
      action: `Connecting to ${target}... Speaker check, lines hot! Kuch dhang ki baat karna, okay?`,
      isBrowserAction: true
    };
  }

  const endCallMatch = lowerCmd.match(/^ended\s+call\s+with\s+(.+)$/);
  if (endCallMatch) {
    const name = endCallMatch[1].trim();
    return {
      action: `Call ended with ${name}.`,
      isBrowserAction: true
    };
  }

  // Zoya Mobile Message Simulation Commands
  const msgMatch = lowerCmd.match(/^(?:send\s+message\s+to|message|send\s+sms\s+to)\s+(.+?)\s+saying[:\s]+(.+)$/);
  if (msgMatch) {
    const recipient = msgMatch[1].trim();
    const text = msgMatch[2].trim();
    return {
      action: `Sending message to ${recipient} saying "${text}". Mission accomplished!`,
      isBrowserAction: true
    };
  }

  return { action: "", isBrowserAction: false };
}
