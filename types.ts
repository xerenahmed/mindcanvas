export enum TopicStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

export enum TopicColor {
  WHITE = 'bg-white',
  BLUE = 'bg-blue-50',
  GREEN = 'bg-green-50',
  YELLOW = 'bg-yellow-50',
  RED = 'bg-red-50',
  PURPLE = 'bg-purple-50',
}

export interface TopicLog {
  id: string;
  text: string;
  timestamp: number;
}

export interface Topic {
  id: string;
  x: number;
  y: number;
  title: string;
  content: string;
  status: TopicStatus;
  logs: TopicLog[];
  color: TopicColor;
  zIndex: number;
  createdAt: number;
  externalLink?: string; // URL to external resource (e.g. Jira)
  source?: 'jira' | 'manual';
  collapsed?: boolean;
  jiraKey?: string; // Jira issue key for matching (e.g., "PROJ-123")
  isLabel?: boolean; // True for title-only label cards
}

export interface Coordinates {
  x: number;
  y: number;
}

export interface JiraIssue {
  key: string;
  summary: string;
  description: string;
  status: string;
  link: string;
}
