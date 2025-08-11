// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const SKILLS_KEY = '@skills_data';

export const skillsStorage = {
  // Save skills to storage
  saveSkills: async (skills) => {
    try {
      const jsonValue = JSON.stringify(skills);
      await AsyncStorage.setItem(SKILLS_KEY, jsonValue);
      console.log('Skills saved successfully:', skills.length, 'skills');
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
        console.log('Skills loaded successfully:', skills.length, 'skills');
        return skills;
      }
      console.log('No skills found, returning empty array');
      return [];
    } catch (error) {
      console.error('Error loading skills:', error);
      // Return empty array instead of throwing error to prevent app crashes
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
  },

  // Debug function to check what's in storage
  debugStorage: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(SKILLS_KEY);
      console.log('Raw storage value:', jsonValue);
      if (jsonValue) {
        const parsed = JSON.parse(jsonValue);
        console.log('Parsed skills:', parsed);
      }
    } catch (error) {
      console.error('Debug storage error:', error);
    }
  }
};