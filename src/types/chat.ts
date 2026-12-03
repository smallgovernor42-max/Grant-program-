export type MessageSender = 'applicant' | 'admin' | 'ai';

export interface MessageAttachment {
  id: string;
  name: string;
  type: 'document' | 'image';
  size: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  senderName: string;
  text: string;
  timestamp: string;
  attachments?: MessageAttachment[];
  status?: 'sent' | 'delivered' | 'read';
}

export interface Conversation {
  id: string;
  applicantId: string;
  unreadCount: number;
  isAssigned: boolean;
  lastMessagePreview: string;
  lastTimestamp: string;
  messages: ChatMessage[];
}

export type ConversationFilter = 'all' | 'unread' | 'assigned';

export type NavSection =
  | 'home'
  | 'how-nsf-works'
  | 'opportunities'
  | 'eligibility'
  | 'apply'
  | 'proposal-prep'
  | 'status'
  | 'faq'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'admin'
  | 'inbox'
  | 'contacts'
  | 'campaigns'
  | 'analytics'
  | 'ai-assistant'
  | 'payment-demo'
  | 'settings';
