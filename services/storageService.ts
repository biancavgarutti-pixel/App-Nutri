import { User, Message, AppState } from '../types';

const STORAGE_KEY = 'gymrats_sugar_free_v2_google';

const DEFAULT_STATE: AppState = {
  currentUser: null,
  groupName: '',
  startDate: new Date().toISOString(),
  users: [],
  messages: []
};

export const getStorageData = (): AppState => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return DEFAULT_STATE;
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading storage", error);
    return DEFAULT_STATE;
  }
};

export const saveStorageData = (data: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving storage", error);
  }
};

export const logout = (state: AppState): AppState => {
  const newState = {
    ...state,
    currentUser: null
  };
  saveStorageData(newState);
  return newState;
};

export const joinGroup = (userProfile: { name: string; email: string; avatar: string; googleId: string; age: number; weight: number }): AppState => {
  const currentData = getStorageData();
  const now = new Date().toISOString();
  
  // Ensure everyone joins the same group
  const groupName = currentData.groupName || "Esquadrão Zero Açúcar";
  // Keep the original start date of the group so everyone is on the same timeline, or start now if first.
  const startDate = currentData.startDate || now;
  
  let existingUsers = currentData.users || [];
  let existingMessages = currentData.messages || [];

  // DATABASE LOGIC: Check if user already exists based on GOOGLE ID
  const existingUserIndex = existingUsers.findIndex(u => u.id === userProfile.googleId);

  if (existingUserIndex !== -1) {
    // User exists in DB: Log them in and update their profile info from Google (in case avatar changed)
    const existingUser = existingUsers[existingUserIndex];
    const updatedUser: User = {
      ...existingUser,
      name: userProfile.name,
      email: userProfile.email,
      avatar: userProfile.avatar,
      age: userProfile.age,
      weight: userProfile.weight
    };

    // Update the user in the 'database' list
    existingUsers[existingUserIndex] = updatedUser;

    // Add return message if they haven't checked in today
    const lastCheckInDate = existingUser.lastCheckIn ? new Date(existingUser.lastCheckIn).toDateString() : '';
    const todayDate = new Date().toDateString();
    
    let newMessages = [...existingMessages];
    if (lastCheckInDate !== todayDate) {
        const returnMsg: Message = {
            id: `sys-${Date.now()}`,
            userId: 'system',
            text: `${updatedUser.name} retornou ao desafio!`,
            timestamp: now,
            isSystem: true
        };
        newMessages.push(returnMsg);
    }

    const newState: AppState = {
      currentUser: updatedUser,
      groupName: groupName,
      startDate: startDate,
      users: [...existingUsers],
      messages: newMessages
    };

    saveStorageData(newState);
    return newState;
  }

  // User does not exist: Create New User with Google ID as ID
  const newUser: User = {
    id: userProfile.googleId, // Use Google ID as the robust Database ID
    name: userProfile.name,
    email: userProfile.email,
    avatar: userProfile.avatar,
    streak: 0,
    lastCheckIn: null,
    checkIns: [],
    age: userProfile.age,
    weight: userProfile.weight
  };

  // Add welcome message
  const welcomeMsg: Message = {
    id: `sys-${Date.now()}`,
    userId: 'system',
    text: `${userProfile.name} entrou no desafio!`,
    timestamp: now,
    isSystem: true
  };

  const newState: AppState = {
    currentUser: newUser,
    groupName: groupName,
    startDate: startDate,
    users: [...existingUsers, newUser],
    messages: [...existingMessages, welcomeMsg]
  };

  saveStorageData(newState);
  return newState;
};

export const performCheckIn = (state: AppState): AppState => {
  if (!state.currentUser) return state;

  const now = new Date().toISOString();
  const updatedUser = {
    ...state.currentUser,
    streak: state.currentUser.streak + 1,
    lastCheckIn: now,
    checkIns: [...(state.currentUser.checkIns || []), now]
  };

  // Update user in the users list as well by matching ID
  const updatedUsers = state.users.map(u => u.id === state.currentUser!.id ? updatedUser : u);

  const newState = {
    ...state,
    currentUser: updatedUser,
    users: updatedUsers
  };

  saveStorageData(newState);
  return newState;
};

export const addMessage = (state: AppState, text: string): AppState => {
  if (!state.currentUser) return state;

  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    userId: state.currentUser.id,
    text,
    timestamp: new Date().toISOString()
  };

  const newState = {
    ...state,
    messages: [...state.messages, newMessage]
  };

  saveStorageData(newState);
  return newState;
};