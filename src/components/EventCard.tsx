import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Event } from '../types';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface EventCardProps {
  event: Event;
  onPress?: () => void;
  onDelete?: () => void;
  isLast?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ event, onPress, onDelete, isLast }) => {
  const eventDate = new Date(event.date);
  const isOverdue = eventDate < new Date() && event.status === 'Pending';

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'School': return '#3b82f6';
      case 'Work': return '#f59e0b';
      case 'Personal': return '#ec4899';
      default: return '#6366f1';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'School': return 'school-outline';
      case 'Work': return 'briefcase-outline';
      case 'Personal': return 'heart-outline';
      default: return 'calendar-outline';
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'School': return '#dbeafe';
      case 'Work': return '#fef3c7';
      case 'Personal': return '#fce7f3';
      default: return '#e0e7ff';
    }
  };

  const formatTime = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return {
      time: `${formattedHours}:${formattedMinutes}`,
      ampm
    };
  };

  const timeData = formatTime(eventDate);
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Time Column */}
      <View style={styles.timeColumn}>
        <Text style={styles.timeText}>{timeData.time}</Text>
        <Text style={styles.ampmText}>{timeData.ampm}</Text>
      </View>

      {/* Timeline Column */}
      <View style={styles.timelineColumn}>
        <View style={[styles.dot, { backgroundColor: getCategoryColor(event.category) }]} />
        {!isLast && <View style={styles.line} />}
      </View>

      {/* Content Column */}
      <View style={styles.contentColumn}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
          {isOverdue && (
            <View style={styles.dueBadge}>
              <Text style={styles.dueText}>DUE!</Text>
            </View>
          )}
        </View>
        <View style={styles.detailsContainer}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={12} color="#94a3b8" style={{ marginRight: 4 }} />
            <Text style={styles.description} numberOfLines={1}>{formatDate(eventDate)}</Text>
          </View>
          {event.location ? (
            <View style={styles.detailItem}>
              <Ionicons name="location-outline" size={12} color="#94a3b8" style={{ marginRight: 4 }} />
              <Text style={styles.description} numberOfLines={1}>{event.location}</Text>
            </View>
          ) : null}
          {event.description ? (
            <View style={styles.detailItem}>
              <Ionicons name="document-text-outline" size={12} color="#94a3b8" style={{ marginRight: 4 }} />
              <Text style={styles.description} numberOfLines={1}>{event.description}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Icon Column */}
      <View style={styles.iconColumn}>
        <View style={[styles.iconBox, { backgroundColor: getCategoryBg(event.category) }]}>
          <Ionicons name={getCategoryIcon(event.category) as any} size={20} color={getCategoryColor(event.category)} />
        </View>
        {onDelete && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Ionicons name="trash-bin-outline" size={16} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    minHeight: 60,
  },
  timeColumn: {
    width: 60,
    alignItems: 'center',
    paddingTop: 4,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1e293b',
  },
  ampmText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    marginTop: -2,
  },
  timelineColumn: {
    width: 30,
    alignItems: 'center',
    paddingTop: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 2,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  line: {
    position: 'absolute',
    top: 20,
    bottom: -20,
    width: 2,
    backgroundColor: '#f1f5f9',
    zIndex: 1,
  },
  contentColumn: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    flex: 1,
  },
  dueBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  dueText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
  },
  description: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
    fontWeight: '500',
  },
  detailsContainer: {
    marginTop: 2,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  iconColumn: {
    width: 44,
    alignItems: 'flex-end',
    paddingTop: 0,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
});

export default EventCard;
