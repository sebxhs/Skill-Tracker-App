// src/screens/SkillListScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl
} from 'react-native';
import { FAB, Card, Chip, SearchBar, ButtonGroup } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { skillsStorage } from '../utils/storage';

const SkillListScreen = ({ navigation }) => {
  const [skills, setSkills] = useState([]);
  const [filteredSkills, setFilteredSkills] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [sortOrder, setSortOrder] = useState('progress_desc');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const difficultyButtons = ['All', 'Easy', 'Medium', 'Hard'];
  const sortButtons = ['Progress ↓', 'Progress ↑', 'Name ↑'];

  // Load skills when screen focuses
  useFocusEffect(
    useCallback(() => {
      console.log('SkillListScreen focused, loading skills...');
      loadSkills();
    }, [])
  );

  const loadSkills = async () => {
    try {
      console.log('Loading skills from storage...');
      const loadedSkills = await skillsStorage.loadSkills();
      console.log('Loaded skills:', loadedSkills);
      setSkills(loadedSkills);
      setLoading(false);
    } catch (error) {
      console.error('Error loading skills:', error);
      Alert.alert('Error', 'Failed to load skills');
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSkills();
    setRefreshing(false);
  };

  // Apply filters and sorting whenever dependencies change
  useEffect(() => {
    console.log('Applying filters. Skills count:', skills.length);
    let result = [...skills];

    // Filter by search query
    if (searchQuery) {
      result = result.filter(skill =>
        skill.skill.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.notes.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by difficulty
    if (selectedDifficulty !== 'All') {
      result = result.filter(skill => skill.difficulty === selectedDifficulty);
    }

    // Sort the results
    switch (sortOrder) {
      case 'progress_desc':
        result.sort((a, b) => b.progress - a.progress);
        break;
      case 'progress_asc':
        result.sort((a, b) => a.progress - b.progress);
        break;
      case 'name_asc':
        result.sort((a, b) => a.skill.localeCompare(b.skill));
        break;
    }

    console.log('Filtered skills count:', result.length);
    setFilteredSkills(result);
  }, [skills, searchQuery, selectedDifficulty, sortOrder]);

  const deleteSkill = async (skillId) => {
    try {
      const updatedSkills = skills.filter(skill => skill.id !== skillId);
      await skillsStorage.saveSkills(updatedSkills);
      setSkills(updatedSkills);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete skill');
    }
  };

  const confirmDelete = (skill) => {
    Alert.alert(
      'Delete Skill',
      `Are you sure you want to delete "${skill.skill}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteSkill(skill.id) }
      ]
    );
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const handleAddSkill = () => {
    console.log('Navigating to AddEditSkill');
    navigation.navigate('AddEditSkill', {
      onSkillAdded: () => {
        console.log('Skill added callback triggered');
        loadSkills();
      }
    });
  };

  const handleEditSkill = (skill) => {
    console.log('Navigating to edit skill:', skill.skill);
    navigation.navigate('AddEditSkill', { 
      skill,
      onSkillUpdated: () => {
        console.log('Skill updated callback triggered');
        loadSkills();
      }
    });
  };

  const renderSkillItem = ({ item }) => (
    <Card containerStyle={styles.cardContainer}>
      <TouchableOpacity
        onPress={() => navigation.navigate('SkillDetail', { skill: item })}
        style={styles.skillItem}
      >
        <View style={styles.skillHeader}>
          <Text style={styles.skillName}>{item.skill}</Text>
          <View style={styles.skillActions}>
            <TouchableOpacity
              onPress={() => handleEditSkill(item)}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color="#6366f1" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => confirmDelete(item)}
              style={styles.actionButton}
            >
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.skillInfo}>
          <Chip
            title={item.difficulty}
            buttonStyle={[styles.chip, { backgroundColor: getDifficultyColor(item.difficulty) }]}
            titleStyle={styles.chipText}
          />
          <Text style={styles.category}>{item.category}</Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={[styles.progressText, { color: getProgressColor(item.progress) }]}>
              {item.progress}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${item.progress}%`,
                  backgroundColor: getProgressColor(item.progress)
                }
              ]}
            />
          </View>
        </View>

        {item.notes && (
          <Text style={styles.notes} numberOfLines={2}>
            {item.notes}
          </Text>
        )}
      </TouchableOpacity>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading skills...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar
        placeholder="Search skills..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        containerStyle={styles.searchContainer}
        inputContainerStyle={styles.searchInput}
        lightTheme
      />

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Difficulty:</Text>
        <ButtonGroup
          onPress={(index) => setSelectedDifficulty(difficultyButtons[index])}
          selectedIndex={difficultyButtons.indexOf(selectedDifficulty)}
          buttons={difficultyButtons}
          containerStyle={styles.buttonGroup}
          selectedButtonStyle={styles.selectedButton}
          textStyle={styles.buttonText}
        />
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Sort by:</Text>
        <ButtonGroup
          onPress={(index) => {
            const sortOptions = ['progress_desc', 'progress_asc', 'name_asc'];
            setSortOrder(sortOptions[index]);
          }}
          selectedIndex={['progress_desc', 'progress_asc', 'name_asc'].indexOf(sortOrder)}
          buttons={sortButtons}
          containerStyle={styles.buttonGroup}
          selectedButtonStyle={styles.selectedButton}
          textStyle={styles.buttonText}
        />
      </View>

      <FlatList
        data={filteredSkills}
        renderItem={renderSkillItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="library-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>
              {skills.length === 0 ? 'No skills added yet' : 'No skills found'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery || selectedDifficulty !== 'All' 
                ? 'Try adjusting your filters' 
                : 'Add your first skill to get started'}
            </Text>
            {skills.length === 0 && (
              <TouchableOpacity onPress={handleAddSkill} style={styles.emptyButton}>
                <Text style={styles.emptyButtonText}>Add Your First Skill</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      <FAB
        icon={{ name: 'add', color: 'white' }}
        color="#6366f1"
        onPress={handleAddSkill}
        style={styles.fab}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  searchContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 10,
  },
  filtersContainer: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  buttonGroup: {
    height: 35,
    borderRadius: 8,
    marginBottom: 0,
  },
  selectedButton: {
    backgroundColor: '#6366f1',
  },
  buttonText: {
    fontSize: 12,
  },
  listContainer: {
    padding: 15,
    paddingTop: 5,
  },
  cardContainer: {
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  skillItem: {
    padding: 0,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  skillName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  skillActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 5,
  },
  skillInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  category: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 15,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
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
  notes: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  emptyButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
});

export default SkillListScreen;