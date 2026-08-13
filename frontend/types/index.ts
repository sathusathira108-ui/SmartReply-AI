export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'AGENT';
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  language: string;
  totalConversations: number;
  lastContact: string;
  status: 'ACTIVE' | 'BLOCKED' | 'VIP';
  orders?: Order[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderType: 'CUSTOMER' | 'AI' | 'AGENT' | 'SYSTEM';
  content: string;
  whatsappMessageId?: string;
  status: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  createdAt: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  customer: Customer;
  status: 'OPEN' | 'CLOSED' | 'ASSIGNED';
  mode: 'AI' | 'HUMAN';
  detectedLanguage: string;
  lastIntent?: string;
  assignedUserId?: string;
  assignedUser?: User;
  messages?: Message[];
  escalations?: Escalation[];
  createdAt: string;
  updatedAt: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customer?: Customer;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  total: number;
  items: string;
  shippingAddress?: string;
  estimatedDelivery?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Escalation {
  id: string;
  conversationId: string;
  conversation?: Conversation;
  customerId: string;
  customer?: Customer;
  reason: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'ASSIGNED' | 'RESOLVED';
  assignedUserId?: string;
  assignedUser?: User;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  summary: {
    totalMessages: number;
    totalConversations: number;
    activeConversations: number;
    aiResolvedConversations: number;
    humanEscalations: number;
    resolutionRate: string;
    avgResponseTimeSec: number;
  };
  topIntents: Array<{ intent: string; count: number }>;
  languageDistribution: Array<{ language: string; code: string; count: number }>;
}
