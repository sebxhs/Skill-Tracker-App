// src/screens/DataManagementScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native';
import { Button, Card } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { skillsStorage } from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Sample data
const sampleSkills = [
  {
    id: 1,
    skill: "React Native",
    progress: 70,
    difficulty: "Hard",
    notes: "Building mobile apps with JavaScript. Working on navigation and state management.",
    category: "Programming",
    startDate: "2024-01-15",
    targetDate: "2024-06-15"
  },
  {
    id: 2,
    skill: "Sketching",
    progress: 45,
    difficulty: "Medium",
    notes: "Learning basic drawing techniques and perspective. Practicing daily sketches.",
    category: "Art",
    startDate: "2024-02-01",
    targetDate: "2024-08-01"
  },
  {
    id: 3,
    skill: "3D Modeling",
    progress: 30,
    difficulty: "Hard",
    notes: "Using Blender for 3D modeling. Currently learning texturing and lighting.",
    category: "Design",
    startDate: "2024-03-01",
    targetDate: "2024-09-01"
  },
  {
    id: 4,
    skill: "Spanish",
    progress: 85,
    difficulty: "Medium",
    notes: "Conversational level reached. Focusing on business vocabulary now.",
    category: "Language",
    startDate: "2023-09-01",
    targetDate: "2024-09-01"
  },
  {
    id: 5,
    skill: "Photography",
    progress: 60,
    difficulty: "Easy",
    notes: "Learning composition and lighting techniques. Exploring portrait photography.",
    category: "Art",
    startDate: "2024-01-01",
    targetDate: "2024-07-01"
  },
  {
    id: 6,
    skill: "Machine Learning",
    progress: 25,
    difficulty: "Hard",
    notes: "Starting with Python and basic algorithms. Working through online courses.",
    category: "Programming",
    startDate: "2024-04-01",
    targetDate: "2024-12-01"
  }
];

const DataManagementScreen = () => {
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');

  const loadSampleData = async () => {
    setLoading(true);
    try {
      console.log('Loading sample data...');
      console.log('Sample skills:', sampleSkills);
      
      await skillsStorage.saveSkills(sampleSkills);
      console.log('Sample data saved successfully');
      
      // Verify the data was saved
      const savedSkills = await skillsStorage.loadSkills();
      console.log('Verification - loaded skills:', savedSkills);
      
      Alert.alert('Success', `Sample data loaded successfully! ${savedSkills.length} skills added.`);
    } catch (error) {
      console.error('Error loading sample data:', error);
      Alert.alert('Error', `Failed to load sample data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all skills? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await skillsStorage.clearSkills();
              Alert.alert('Success', 'All data cleared successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const debugStorage = async () => {
    try {
      console.log('=== DEBUG STORAGE ===');
      
      // Check raw AsyncStorage
      const rawValue = await AsyncStorage.getItem('@skills_data');
      console.log('Raw AsyncStorage value:', rawValue);
      
      // Check through our utility
      const skills = await skillsStorage.loadSkills();
      console.log('Skills through utility:', skills);
      console.log('Skills count:', skills.length);
      
      // Get all AsyncStorage keys
      const allKeys = await AsyncStorage.getAllKeys();
      console.log('All AsyncStorage keys:', allKeys);
      
      setDebugInfo(`
Raw storage: ${rawValue ? 'Data exists' : 'No data'}
Utility result: ${skills.length} skills
All keys: ${allKeys.join(', ')}
      `);
      
      Alert.alert('Debug Info', `Found ${skills.length} skills. Check console for details.`);
    } catch (error) {
      console.error('Debug error:', error);
      Alert.alert('Debug Error', error.message);
    }
  };

  const testDirectSave = async () => {
    try {
      setLoading(true);
      console.log('Testing direct AsyncStorage save...');
      
      // Save directly to AsyncStorage
      const testData = [{ id: 999, skill: 'Test Skill', progress: 50, difficulty: 'Easy', category: 'Test' }];
      await AsyncStorage.setItem('@skills_data', JSON.stringify(testData));
      console.log('Direct save completed');
      
      // Try to load it back
      const loaded = await AsyncStorage.getItem('@skills_data');
      console.log('Direct load result:', loaded);
      
      Alert.alert('Test Complete', 'Check console for results');
    } catch (error) {
      console.error('Test error:', error);
      Alert.alert('Test Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card containerStyle={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="bug-outline" size={24} color="#9333ea" />
          <Text style={styles.cardTitle}>Debug Storage</Text>
        </View>
        <Text style={styles.cardDescription}>
          Test and debug the AsyncStorage functionality.
        </Text>
        {debugInfo !== '' && (
          <View style={styles.debugInfo}>
            <Text style={styles.debugText}>{debugInfo}</Text>
          </View>
        )}
        <View style={styles.buttonRow}>
          <Button
            title="Debug Storage"
            onPress={debugStorage}
            buttonStyle={[styles.button, { backgroundColor: '#9333ea' }]}
          />
          <Button
            title="Test Direct Save"
            onPress={testDirectSave}
            loading={loading}
            buttonStyle={[styles.button, { backgroundColor: '#0ea5e9' }]}
          />
        </View>
      </Card>

      <Card containerStyle={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="download-outline" size={24} color="#6366f1" />
          <Text style={styles.cardTitle}>Load Sample Data</Text>
        </View>
        <Text style={styles.cardDescription}>
          Load sample skills data to populate your app with example entries. 
          This includes various skills across different categories and difficulty levels.
        </Text>
        <Button
          title="Load Sample Data"
          onPress={loadSampleData}
          loading={loading}
          buttonStyle={[styles.button, styles.loadButton]}
          icon={<Ionicons name="download" size={20} color="white" style={{ marginRight: 8 }} />}
        />
      </Card>

      <Card containerStyle={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="trash-outline" size={24} color="#ef4444" />
          <Text style={styles.cardTitle}>Clear All Data</Text>
        </View>
        <Text style={styles.cardDescription}>
          Remove all skills from local storage. This action cannot be undone.
          Use this to start fresh or clear test data.
        </Text>
        <Button
          title="Clear All Data"
          onPress={clearAllData}
          loading={loading}
          buttonStyle={[styles.button, styles.clearButton]}
          icon={<Ionicons name="trash" size={20} color="white" style={{ marginRight: 8 }} />}
        />
      </Card>

      <Card containerStyle={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="information-circle-outline" size={24} color="#6b7280" />
          <Text style={styles.cardTitle}>Sample Data Info</Text>
        </View>
        <Text style={styles.cardDescription}>
          The sample data includes 6 different skills:
        </Text>
        <View style={styles.sampleList}>
          {sampleSkills.map((skill, index) => (
            <View key={index} style={styles.sampleItem}>
              <Text style={styles.sampleSkill}>{skill.skill}</Text>
              <Text style={styles.sampleDetails}>
                {skill.progress}% • {skill.difficulty} • {skill.category}
              </Text>
            </View>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  card: {
    borderRadius: 12,
    margin: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 10,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 20,
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    flex: 1,
    marginHorizontal: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  loadButton: {
    backgroundColor: '#6366f1',
  },
  clearButton: {
    backgroundColor: '#ef4444',
  },
  debugInfo: {
    backgroundColor: '#f3f4f6',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  debugText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#374151',
  },
  sampleList: {
    marginTop: 10,
  },
  sampleItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  sampleSkill: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  sampleDetails: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
});

export default DataManagementScreen;