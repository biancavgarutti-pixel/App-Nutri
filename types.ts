export interface User {
  id: string;
  name: string;
  email?: string;
  avatar: string;
  streak: number;
  lastCheckIn: string | null; // ISO Date string
  checkIns: string[]; // Array of ISO date strings for every check-in
  age?: number;
  weight?: number; // in kg
}

export interface Message {
  id: string;
  userId: string;
  text: string;
  timestamp: string; // ISO Date string
  isSystem?: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: string;
  calories: number;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}

export interface AppState {
  currentUser: User | null;
  groupName: string;
  startDate: string; // ISO Date string of when the challenge started
  users: User[];
  messages: Message[];
}

export enum AppTab {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  RECIPES = 'RECIPES',
}