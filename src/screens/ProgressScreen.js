// src/screens/ProgressScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Dimensions
} from 'react-native';
import { Card, Avatar, Chip } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { skillsStorage } from '../utils/storage';

const { width } = Dimensions.get('window');

const ProgressScreen = () => {
  const [skills, setSkills] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalSkills: 0,
    averageProgress: 0,
    completedSkills: 0,
    inProgressSkills: 0
  });

  // Load skills when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadSkills();
    }, [])
  );

  const loadSkills = async () => {
    try {
      const loadedSkills = await skillsStorage.loadSkills();
      setSkills(loadedSkills);
      calculateStats(loadedSkills);
    } catch (error) {
      console.error('Failed to load skills:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSkills();
    setRefreshing(false);
  };

  const calculateStats = (skillsData) => {
    const totalSkills = skillsData.length;
    const totalProgress = skillsData.reduce((sum, skill) => sum + skill.progress, 0);
    const averageProgress = totalSkills > 0 ? Math.round(totalProgress / totalSkills) : 0;
    const completedSkills = skillsData.filter(skill => skill.progress >= 100).length;
    const inProgressSkills = skillsData.filter(skill => skill.progress > 0 && skill.progress < 100).length;

    setStats({
      totalSkills,
      averageProgress,
      completedSkills,
      inProgressSkills
    });
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#10b981'; // Green for completed
    if (progress >= 80) return '#3b82f6';  // Blue for almost done
    if (progress >= 60) return '#8b5cf6';  // Purple for good progress
    if (progress >= 40) return '#f59e0b';  // Orange for moderate
    if (progress >= 20) return '#ef4444';  // Red for low
    return '#6b7280'; // Gray for just started
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getProgressLabel = (progress) => {
    if (progress >= 100) return 'Completed';
    if (progress >= 80) return 'Almost Done';
    if (progress >= 60) return 'Good Progress';
    if (progress >= 40) return 'Moderate';
    if (progress >= 20) return 'Getting Started';
    return 'Just Started';
  };

  const sortedSkills = [...skills].sort((a, b) => b.progress - a.progress);

  const renderProgressBar = (skill) => (
    <View key={skill.id} style={styles.progressItem}>
      <View style={styles.skillHeader}>
        <View style={styles.skillInfo}>
          <Text style={styles.skillName}>{skill.skill}</Text>
          <View style={styles.skillMeta}>
            <Chip
              title={skill.difficulty}
              buttonStyle={[
                styles.difficultyChip,
                { backgroundColor: getDifficultyColor(skill.difficulty) }
              ]}
              titleStyle={styles.chipText}
            />
            <Text style={styles.category}>{skill.category}</Text>
          </View>
        </View>
        <View style={styles.progressValue}>
          <Text style={[styles.progressText, { color: getProgressColor(skill.progress) }]}>
            {skill.progress}%
          </Text>
          <Text style={styles.progressLabel}>{getProgressLabel(skill.progress)}</Text>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${skill.progress}%`,
                backgroundColor: getProgressColor(skill.progress)
              }
            ]}
          />
        </View>
      </View>

      {skill.progress >= 100 && (
        <View style={styles.completedBadge}>
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text style={styles.completedText}>Completed!</Text>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Stats Overview */}
      <Card containerStyle={styles.statsCard}>
        <Text style={styles.cardTitle}>Learning Progress Overview</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Ionicons name="library" size={24} color="#6366f1" />
            </View>
            <Text style={styles.statValue}>{stats.totalSkills}</Text>
            <Text style={styles.statLabel}>Total Skills</Text>
          </View>
          
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Ionicons name="trending-up" size={24} color="#10b981" />
            </View>
            <Text style={styles.statValue}>{stats.averageProgress}%</Text>
            <Text style={styles.statLabel}>Avg Progress</Text>
          </View>
          
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            </View>
            <Text style={styles.statValue}>{stats.completedSkills}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Ionicons name="time" size={24} color="#f59e0b" />
            </View>
            <Text style={styles.statValue}>{stats.inProgressSkills}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
        </View>

        {/* Overall Progress Bar */}
        <View style={styles.overallProgress}>
          <Text style={styles.overallProgressLabel}>Overall Progress</Text>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${stats.averageProgress}%`,
                    backgroundColor: getProgressColor(stats.averageProgress)
                  }
                ]}
              />
            </View>
          </View>
          <Text style={[styles.progressText, { color: getProgressColor(stats.averageProgress) }]}>
            {stats.averageProgress}% Complete
          </Text>
        </View>
      </Card>

      {/* Individual Skill Progress */}
      <Card containerStyle={styles.skillsCard}>
        <Text style={styles.cardTitle}>Skills Progress</Text>
        {sortedSkills.length > 0 ? (
          <View style={styles.progressList}>
            {sortedSkills.map(renderProgressBar)}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="bar-chart-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No Skills to Track</Text>
            <Text style={styles.emptySubtext}>
              Add some skills to see your progress visualization
            </Text>
          </View>
        )}
      </Card>

      {/* Progress Categories */}
      {skills.length > 0 && (
        <Card containerStyle={styles.categoriesCard}>
          <Text style={styles.cardTitle}>Progress by Category</Text>
          {Object.entries(
            skills.reduce((acc, skill) => {
              if (!acc[skill.category]) {
                acc[skill.category] = { total: 0, count: 0, skills: [] };
              }
              acc[skill.category].total += skill.progress;
              acc[skill.category].count += 1;
              acc[skill.category].skills.push(skill);
              return acc;
            }, {})
          ).map(([category, data]) => {
            const avgProgress = Math.round(data.total / data.count);
            return (
              <View key={category} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName}>{category}</Text>
                  <Text style={styles.categoryCount}>({data.count} skills)</Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${avgProgress}%`,
                          backgroundColor: getProgressColor(avgProgress)
                        }
                      ]}
                    />
                  </View>
                </View>
                <Text style={[styles.categoryProgress, { color: getProgressColor(avgProgress) }]}>
                  {avgProgress}% Average
                </Text>
              </View>
            );
          })}
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  
  // Stats Card Styles
  statsCard: {
    borderRadius: 12,
    margin: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  overallProgress: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  overallProgressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  
  // Skills Card Styles
  skillsCard: {
    borderRadius: 12,
    margin: 15,
    marginTop: 0,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  progressList: {
    gap: 20,
  },
  progressItem: {
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  skillInfo: {
    flex: 1,
    marginRight: 15,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 6,
  },
  skillMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  difficultyChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  chipText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  category: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  progressValue: {
    alignItems: 'flex-end',
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
  },
  progressBarContainer: {
    marginVertical: 8,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 6,
  },
  completedText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  
  // Categories Card Styles
  categoriesCard: {
    borderRadius: 12,
    margin: 15,
    marginTop: 0,
    marginBottom: 30,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryItem: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  categoryCount: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 8,
  },
  categoryProgress: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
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
});

export default ProgressScreen;