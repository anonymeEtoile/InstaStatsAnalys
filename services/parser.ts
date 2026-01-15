import { ParsedReport, GlobalStats, ConversationStats, ParticipantStats, AttachmentStats } from '../types';

const parseNumber = (str: string): number => {
  if (!str) return 0;
  // Remove spaces, non-breaking spaces, and commas
  return parseInt(str.replace(/[\s\u00A0,]/g, ''), 10) || 0;
};

const extractValue = (text: string, regex: RegExp, defaultValue: any = 0): any => {
  const match = text.match(regex);
  if (match && match[1]) {
    if (typeof defaultValue === 'number') {
      return parseNumber(match[1]);
    }
    return match[1].trim();
  }
  return defaultValue;
};

const parseDuration = (text: string): number => {
  // Priority 1: Look for total seconds in parentheses, e.g., (55362 s)
  const totalSecondsMatch = text.match(/\* \*\*Temps total des messages vocaux\s*:\*\*.*\((\d+)[\s\u00A0]*s\)/i);
  if (totalSecondsMatch && totalSecondsMatch[1]) {
    return parseNumber(totalSecondsMatch[1]);
  }

  // Priority 2: Parse "Xh Ym Zs" format
  const durationMatch = text.match(/\* \*\*Temps total des messages vocaux\s*:\*\*\s*([0-9h\sms]+)/i);
  if (durationMatch && durationMatch[1]) {
    const durationStr = durationMatch[1];
    let totalSeconds = 0;
    
    const h = durationStr.match(/(\d+)h/);
    const m = durationStr.match(/(\d+)m/);
    const s = durationStr.match(/(\d+)s/);
    
    if (h) totalSeconds += parseInt(h[1], 10) * 3600;
    if (m) totalSeconds += parseInt(m[1], 10) * 60;
    if (s) totalSeconds += parseInt(s[1], 10);
    
    return totalSeconds;
  }
  return 0;
};

const parseAttachments = (block: string): AttachmentStats => {
  const attachments: AttachmentStats = { Photo: 0, Audio: 0, Reel: 0, Gif: 0, Video: 0 };
  
  // Regex matches:
  // Optional bullet point ([-*]?)
  // Type name (Photo, Audio, etc.)
  // Optional details in parens like (Fichier)
  // Separator :
  // Number
  const regex = /(?:[-*]\s+)?(Photo|Audio|Vidéo|Video|Reel|Gif)(?: \([^)]+\))?\s+:\s+(\d+)/gi;
  
  let match;
  while ((match = regex.exec(block)) !== null) {
    const typeRaw = match[1].toLowerCase();
    const count = parseNumber(match[2]);
    
    let type: keyof AttachmentStats | null = null;
    if (typeRaw.includes('photo')) type = 'Photo';
    else if (typeRaw.includes('audio')) type = 'Audio';
    else if (typeRaw.includes('reel')) type = 'Reel';
    else if (typeRaw.includes('gif')) type = 'Gif';
    else if (typeRaw.includes('vidéo') || typeRaw.includes('video')) type = 'Video';

    if (type) {
      attachments[type] = count;
    }
  }
  return attachments;
};

const parseStatsBlock = (block: string): any => {
  return {
    totalMessages: extractValue(block, /\* \*\*Total d(?:e|es) messages\s*:\*\*\s*(\d+)/i),
    messagesWithText: extractValue(block, /\* \*\*(?:Total de )?Messages avec texte\s*:\*\*\s*(\d+)/i),
    totalWords: extractValue(block, /\* \*\*Total des mots\s*:\*\*\s*(\d+)/i),
    topWord: extractValue(block, /\* \*\*Mot le plus employé\s*:\*\*\s*"([^"\n]+)"/i, "N/A"),
    topEmoji: extractValue(block, /\* \*\*Emoji le plus utilisé\s*:\*\*\s*(.+)/i, "None"),
    reactions: extractValue(block, /\* \*\*Réactions\s*:\*\*\s*(\d+)/i),
    topReaction: extractValue(block, /\* \*\*Réaction la plus utilisée\s*:\*\*\s*(.+)/i, "None"),
    postsSent: extractValue(block, /\* \*\*Publications envoyées(?: \(Posts\))?\s*:\*\*\s*(\d+)/i),
    reelsSent: extractValue(block, /\* \*\*Réels envoyés(?: \(Liens\))?\s*:\*\*\s*(\d+)/i),
    audioDuration: parseDuration(block),
    avgWordsPerMsg: extractValue(block, /\* \*\*Moyenne de mots par message texte\s*:\*\*\s*([\d.]+)/i),
    attachments: parseAttachments(block),
  };
};

export const parseReport = (text: string): ParsedReport => {
  // Normalize newlines
  const normalizedText = text.replace(/\r\n/g, '\n');
  
  // Split by major sections (## )
  const sections = normalizedText.split(/^## /m).filter(s => s.trim().length > 0);

  let globalStats: GlobalStats = {} as GlobalStats;
  let mainUserStats: ParticipantStats = {} as ParticipantStats;
  const conversations: ConversationStats[] = [];

  sections.forEach(section => {
    const lines = section.split('\n');
    const header = lines[0].trim();
    const content = lines.slice(1).join('\n');

    if (header.startsWith('Statistiques globales pour l\'utilisateur principal')) {
      const name = header.split(':')[1]?.trim() || "Main User";
      const stats = parseStatsBlock(content);
      mainUserStats = { name, ...stats };
    } else if (header.startsWith('Statistiques globales')) {
      const stats = parseStatsBlock(content);
      const totalConvs = extractValue(content, /\* \*\*Total des conversations\s*:\*\*\s*(\d+)/i);
      globalStats = { ...stats, totalConversations: totalConvs };
    } else if (header.startsWith('Conversation')) {
      const convId = header.split(':')[1]?.trim() || "Unknown";
      
      // Split conversation into General and Participants
      const parts = content.split('### Contribution par expéditeur');
      const generalBlock = parts[0];
      const participantsBlock = parts[1] || "";

      const generalStats = parseStatsBlock(generalBlock);
      const participants: ParticipantStats[] = [];

      if (participantsBlock) {
        // Split by participants (#### )
        const pSections = participantsBlock.split(/^#### /m).filter(s => s.trim().length > 0);
        pSections.forEach(pSection => {
          const pLines = pSection.split('\n');
          const pName = pLines[0].trim();
          const pContent = pLines.slice(1).join('\n');
          const pStats = parseStatsBlock(pContent);
          participants.push({ name: pName, ...pStats });
        });
      }

      conversations.push({
        id: convId,
        ...generalStats,
        participants
      });
    }
  });

  // Calculate Aggregated Participants (summing up stats across all conversations)
  const participantMap = new Map<string, ParticipantStats>();

  conversations.forEach(conv => {
    conv.participants.forEach(p => {
      const existing = participantMap.get(p.name);
      if (existing) {
        existing.totalMessages += p.totalMessages;
        existing.messagesWithText += p.messagesWithText;
        existing.totalWords += p.totalWords;
        existing.reactions += p.reactions;
        existing.postsSent += p.postsSent;
        existing.reelsSent += p.reelsSent;
        existing.audioDuration += p.audioDuration;
        existing.attachments.Photo += p.attachments.Photo;
        existing.attachments.Audio += p.attachments.Audio;
        existing.attachments.Reel += p.attachments.Reel;
        existing.attachments.Gif += p.attachments.Gif;
        existing.attachments.Video += p.attachments.Video;
        
        // Recalculate average
        existing.avgWordsPerMsg = existing.messagesWithText > 0 
          ? parseFloat((existing.totalWords / existing.messagesWithText).toFixed(2)) 
          : 0;
      } else {
        participantMap.set(p.name, { ...p }); // Clone to avoid ref issues
      }
    });
  });

  return {
    global: globalStats,
    mainUser: mainUserStats,
    conversations,
    aggregatedParticipants: Array.from(participantMap.values()).sort((a, b) => b.totalMessages - a.totalMessages)
  };
};