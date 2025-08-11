// src/screens/AddEditSkillScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import {
  Input,
  Button,
  ButtonGroup,
  Card
} from 'react-native-elements';
import Slider from '@react-native-community/slider';
import { Picker } from '@react-native-picker/picker';
import { skillsStorage } from '../utils/storage';

const AddEditSkillScreen = ({ navigation, route }) => {
  const editingSkill = route.params?.skill;
  const isEditing = !!editingSkill;

  const [formData, setFormData] = useState({
    skill: '',
    progress: 0,
    difficulty: 'Easy',
    notes: '',
    category: 'Programming',
    startDate: new Date().toISOString().split('T')[0],
    targetDate: ''
  });

  const [loading, setLoading] = useState(false);

  const difficultyOptions = ['Easy', 'Medium', 'Hard'];
  const categoryOptions = ['Programming', 'Art', 'Design', 'Language', 'Music', 'Sports', 'Other'];

  useEffect(() => {
    if (isEditing) {
      setFormData(editingSkill);
    }
  }, [isEditing, editingSkill]);

  const handleSave = async () => {
    if (!formData.skill.trim()) {
      Alert.alert('Error', 'Please enter a skill name');
      return;
    }

    setLoading(true);
    try {
      console.log('Starting save process...');
      const currentSkills = await skillsStorage.loadSkills();
      console.log('Current skills loaded:', currentSkills);
      
      let updatedSkills;

      if (isEditing) {
        updatedSkills = currentSkills.map(skill =>
          skill.id === editingSkill.id ? { ...formData, id: editingSkill.id } : skill
        );
        console.log('Updated existing skill');
      } else {
        const newSkill = {
          ...formData,
          id: Date.now() // Simple ID generation
        };
        updatedSkills = [...currentSkills, newSkill];
        console.log('Added new skill:', newSkill);
      }

      console.log('About to save skills:', updatedSkills);
      await skillsStorage.saveSkills(updatedSkills);
      console.log('Skills saved successfully');
      
      // Call the callback to refresh the list
      if (route.params?.onSkillAdded && !isEditing) {
        route.params.onSkillAdded();
      } else if (route.params?.onSkillUpdated && isEditing) {
        route.params.onSkillUpdated();
      }
      
      Alert.alert(
        'Success', 
        isEditing ? 'Skill updated successfully!' : 'Skill added successfully!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', `Failed to save skill: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card containerStyle={styles.card}>
          <Input
            label="Skill Name"
            value={formData.skill}
            onChangeText={(text) => setFormData({ ...formData, skill: text })}
            placeholder="e.g. React Native, Photography..."
            labelStyle={styles.label}
          />

          <View style={styles.sliderContainer}>
            <Text style={styles.label}>Progress: {formData.progress}%</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              value={formData.progress}
              onValueChange={(value) => setFormData({ ...formData, progress: Math.round(value) })}
              minimumTrackTintColor={getProgressColor(formData.progress)}
              maximumTrackTintColor="#e5e5e5"
              thumbStyle={{ backgroundColor: getProgressColor(formData.progress) }}
              step={5}
            />
            <View style={styles.progressPreview}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${formData.progress}%`,
                      backgroundColor: getProgressColor(formData.progress)
                    }
                  ]}
                />
              </View>
            </View>
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Difficulty Level</Text>
            <ButtonGroup
              onPress={(index) => setFormData({ ...formData, difficulty: difficultyOptions[index] })}
              selectedIndex={difficultyOptions.indexOf(formData.difficulty)}
              buttons={difficultyOptions}
              containerStyle={styles.buttonGroup}
              selectedButtonStyle={styles.selectedButton}
            />
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
                style={styles.picker}
              >
                {categoryOptions.map((category) => (
                  <Picker.Item key={category} label={category} value={category} />
                ))}
              </Picker>
            </View>
          </View>

          <Input
            label="Start Date"
            value={formData.startDate}
            onChangeText={(text) => setFormData({ ...formData, startDate: text })}
            placeholder="YYYY-MM-DD"
            labelStyle={styles.label}
          />

          <Input
            label="Target Date (Optional)"
            value={formData.targetDate}
            onChangeText={(text) => setFormData({ ...formData, targetDate: text })}
            placeholder="YYYY-MM-DD"
            labelStyle={styles.label}
          />

          <Input
            label="Notes"
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            placeholder="Add your learning notes, goals, or resources..."
            multiline
            numberOfLines={4}
            labelStyle={styles.label}
            inputStyle={styles.notesInput}
          />

          <View style={styles.buttonContainer}>
            <Button
              title={isEditing ? 'Update Skill' : 'Add Skill'}
              onPress={handleSave}
              loading={loading}
              buttonStyle={styles.saveButton}
            />
            <Button
              title="Cancel"
              onPress={() => navigation.goBack()}
              buttonStyle={styles.cancelButton}
              titleStyle={styles.cancelButtonText}
              type="outline"
            />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 5,
  },
  sliderContainer: {
    marginVertical: 20,
  },
  slider: {
    width: '100%',
    height: 40,
    marginVertical: 10,
  },
  progressPreview: {
    marginTop: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  pickerContainer: {
    marginVertical: 15,
  },
  buttonGroup: {
    height: 35,
    borderRadius: 8,
    marginBottom: 0,
  },
  selectedButton: {
    backgroundColor: '#6366f1',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginTop: 8,
  },
  picker: {
    height: 50,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    gap: 10,
    marginTop: 20,
  },
  saveButton: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    paddingVertical: 12,
  },
  cancelButton: {
    borderColor: '#6b7280',
    borderRadius: 8,
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: '#6b7280',
  },
});

export default AddEditSkillScreen;