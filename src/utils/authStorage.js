import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@users_data';
const CURRENT_USER_KEY = '@current_user';
const SKILLS_KEY = '@skills_data';

export const authStorage = {
  // Get all users
  getUsers: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(USERS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error getting users:', error);
      return [];
    }
  },

  // Save users
  saveUsers: async (users) => {
    try {
      const jsonValue = JSON.stringify(users);
      await AsyncStorage.setItem(USERS_KEY, jsonValue);
    } catch (error) {
      console.error('Error saving users:', error);
      throw error;
    }
  },

  // Sign up new user
  signUp: async (userData) => {
    try {
      const users = await authStorage.getUsers();
      
      // Check if user already exists
      const existingUser = users.find(user => user.email === userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };

      // Save to users list
      const updatedUsers = [...users, newUser];
      await authStorage.saveUsers(updatedUsers);

      // Set as current user
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
      
      return newUser;
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const users = await authStorage.getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Update last login
      user.lastLogin = new Date().toISOString();
      const updatedUsers = users.map(u => u.id === user.id ? user : u);
      await authStorage.saveUsers(updatedUsers);

      // Set as current user
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      
      return user;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(CURRENT_USER_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },

  // Logout
  logout: async () => {
    try {
      await AsyncStorage.removeItem(CURRENT_USER_KEY);
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  },

  // Update profile
  updateProfile: async (userId, updatedData) => {
    try {
      const users = await authStorage.getUsers();
      const userIndex = users.findIndex(u => u.id === userId);
      
      if (userIndex === -1) {
        throw new Error('User not found');
      }

      // Update user data
      const updatedUser = { ...users[userIndex], ...updatedData };
      users[userIndex] = updatedUser;
      
      await authStorage.saveUsers(users);
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      
      return updatedUser;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }
};

export const skillsStorage = {
  // Save skills to storage
  saveSkills: async (skills) => {
    try {
      const jsonValue = JSON.stringify(skills);
      await AsyncStorage.setItem(SKILLS_KEY, jsonValue);
      console.log('Skills saved successfully');
    } catch (error) {
      console.error('Error saving skills:', error);
      throw error;
    }
  },

  // Load skills from storage
  loadSkills: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(SKILLS_KEY);
      if (jsonValue != null) {
        const skills = JSON.parse(jsonValue);
        console.log('Skills loaded successfully');
        return skills;
      }
      return [];
    } catch (error) {
      console.error('Error loading skills:', error);
      return [];
    }
  },

  // Clear all skills
  clearSkills: async () => {
    try {
      await AsyncStorage.removeItem(SKILLS_KEY);
      console.log('Skills cleared successfully');
    } catch (error) {
      console.error('Error clearing skills:', error);
      throw error;
    }
  }
};