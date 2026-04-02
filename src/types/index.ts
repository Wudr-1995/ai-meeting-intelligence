export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
}

export interface Meeting {
  id: string;
  title: string;
  date: Date;
  transcript: string | null;
  summary: string | null;
  decisions: string | null;
  status: 'pending' | 'transcribing' | 'analyzing' | 'completed' | 'failed';
  audioUrl: string | null;
  userId: string;
  actionItems?: ActionItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ActionItem {
  id: string;
  description: string;
  owner: string | null;
  dueDate: Date | null;
  completed: boolean;
  meetingId: string;
  meeting?: Meeting;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalysisResult {
  summary: string[];
  decisions: string[];
  actionItems: {
    description: string;
    owner: string | null;
    dueDate: string | null;
  }[];
}

export interface AuthPayload {
  userId: string;
  email: string;
}