export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'parent' | 'senior' | 'admin';
  score: number;
  completedLessons: string[]; // lesson IDs
  reportsFiledCount: number;
  createdAt: string;
  settings: {
    theme: 'dark' | 'light';
    notificationsEnabled: boolean;
    smsAlertsEnabled: boolean;
    language: 'en' | 'es' | 'hi';
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  category: 'UPI & Payments' | 'Phishing & Links' | 'Social Engineering' | 'Senior/Family Scams' | 'Device & Password Security';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  content: string; // Markdown supported
  videoUrl: string; // YouTube video ID or full URL
  preventionTactics: string[];
  quiz: QuizQuestion[];
  xpReward: number;
}

export interface IncidentReport {
  id: string;
  title: string;
  description: string;
  type: 'Financial Fraud' | 'Phishing & Identity' | 'Harassment' | 'Device Compromise';
  location: string; // state/city
  lat?: number; // for maps grounding/visual representation
  lng?: number;
  date: string;
  status: 'PENDING' | 'FORWARDED' | 'UNDER_REVIEW' | 'RESOLVED';
  governmentRefId?: string; // Simulated reference ID from portal
  severity: 'Low' | 'Medium' | 'High';
}

export interface EmergencyContact {
  id: string;
  name: string;
  category: 'Government Hotline' | 'Cyber Cell' | 'Institutional helpline';
  number: string;
  description: string;
  location: string; // National or specific state
  hours: string; // "24/7" or operating hours
}

export interface NewsAlert {
  id: string;
  title: string;
  content: string;
  type: 'Advisory' | 'Urgent Threat' | 'General Awareness';
  date: string;
  source: string;
  severity: 'info' | 'warning' | 'critical';
  url?: string;
}

export interface FeedbackItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ScamAnalysis {
  id: string;
  inputText: string;
  riskScore: number; // 0-100
  verdict: 'SAFE' | 'SUSPICIOUS' | 'FRAUD';
  scamType: string;
  confidence: number;
  dangerSigns: string[];
  tacticsUsed: string[];
  safetyRecommendations: string[];
  explanation: string;
  analyzedAt: string;
  isAiFallback?: boolean;
  isKeyMissing?: boolean;
}
