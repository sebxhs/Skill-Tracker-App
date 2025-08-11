import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { Card, Chip, Button } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';

const SkillDetailScreen = ({ navigation, route }) => {
  const { skill } = route.params;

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

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const calculateDaysFromStart = () => {
    if (!skill.startDate) return 'Unknown';
    const start = new Date(skill.startDate);
    const today = new Date();
    const diffTime = Math.abs(today - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} days`;
  };

  const calculateDaysToTarget = () => {
    if (!skill.targetDate) return 'No target set';
    const target = new Date(skill.targetDate);
    const today = new Date();
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays === 0) return 'Due today';
    return `${diffDays} days remaining`;
  };

  return (
    <ScrollView style={styles.container}>
      <Card containerStyle={styles.headerCard}>
        <View style={styles.header}>
          <Text style={styles.skillName}>{skill.skill}</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddEditSkill', { skill })}
            style={styles.editButton}
          >
            <Ionicons name="create-outline" size={24} color="#6366f1" />
          </TouchableOpacity>
        </View>

        <View style={styles.tagsContainer}>
          <Chip
            title={skill.difficulty}
            buttonStyle={[styles.chip, { backgroundColor: getDifficultyColor(skill.difficulty) }]}
            titleStyle={styles.chipText}
          />
          <Chip
            title={skill.category}
            buttonStyle={[styles.chip, { backgroundColor: '#6366f1' }]}
            titleStyle={styles.chipText}
          />
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Overall Progress</Text>
            <Text style={[styles.progressText, { color: getProgressColor(skill.progress) }]}>
              {skill.progress}%
            </Text>
          </View>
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
          <Text style={styles.progressDescription}>
            {skill.progress >= 80 ? 'Expert level!' : 
             skill.progress >= 50 ? 'Making good progress' : 
             'Just getting started'}
          </Text>
        </View>
      </Card>

      <Card containerStyle={styles.card}>
        <Text style={styles.sectionTitle}>Timeline</Text>
        <View style={styles.timelineItem}>
          <Ionicons name="play-circle-outline" size={20} color="#10b981" />
          <View style={styles.timelineContent}>
            <Text style={styles.timelineLabel}>Started</Text>
            <Text style={styles.timelineValue}>{formatDate(skill.startDate)}</Text>
            <Text style={styles.timelineSubtext}>{calculateDaysFromStart()} ago</Text>
          </View>
        </View>

        {skill.targetDate && (
          <View style={styles.timelineItem}>
            <Ionicons name="flag-outline" size={20} color="#f59e0b" />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Target Date</Text>
              <Text style={styles.timelineValue}>{formatDate(skill.targetDate)}</Text>
              <Text style={styles.timelineSubtext}>{calculateDaysToTarget()}</Text>
            </View>
          </View>
        )}
      </Card>

      {skill.notes && (
        <Card containerStyle={styles.card}>
          <Text style={styles.sectionTitle}>Notes & Progress</Text>
          <Text style={styles.notesText}>{skill.notes}</Text>
        </Card>
      )}

      <Card containerStyle={styles.card}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{skill.progress}%</Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{skill.difficulty}</Text>
            <Text style={styles.statLabel}>Difficulty</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{calculateDaysFromStart().split(' ')[0]}</Text>
            <Text style={styles.statLabel}>Days Learning</Text>
          </View>
        </View>
      </Card>

      <View style={styles.actionContainer}>
        <Button
          title="Edit Skill"
          onPress={() => navigation.navigate('AddEditSkill', { skill })}
          buttonStyle={styles.editActionButton}
          icon={<Ionicons name="create-outline" size={20} color="white" style={{ marginRight: 8 }} />}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({

 headerCard: {
    borderRadius: 12,
    margin: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  editButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  progressSection: {
    marginBottom: 10,
  },
  progressDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  timelineContent: {
    marginLeft: 15,
    flex: 1,
  },
  timelineLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  timelineValue: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  timelineSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
    fontStyle: 'italic',
  },
  notesText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  actionContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  editActionButton: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    paddingVertical: 15,
  },

    });

    export default SkillDetailScreen;
    