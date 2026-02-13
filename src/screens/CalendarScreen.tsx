import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchEvents } from '../redux/slices/eventSlice';
import EventCard from '../components/EventCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const CalendarScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { events, loading } = useAppSelector((state) => state.events);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'School':
        return '#3b82f6';
      case 'Work':
        return '#ef4444';
      case 'Personal':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    await dispatch(fetchEvents());
  };

  // Mark dates with events
  const markedDates: { [key: string]: any } = {};
  events.forEach((event) => {
    const dateKey = new Date(event.date).toISOString().split('T')[0];
    if (!markedDates[dateKey]) {
      markedDates[dateKey] = {
        marked: true,
        dotColor: getCategoryColor(event.category),
      };
    }
  });

  // Mark selected date
  if (markedDates[selectedDate]) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: '#6366f1',
    };
  } else {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: '#6366f1',
    };
  }

  const onDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const selectedDateEvents = events.filter((event) => {
    const eventDate = new Date(event.date).toISOString().split('T')[0];
    return eventDate === selectedDate;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Calendar
          onDayPress={onDayPress}
          markedDates={markedDates}
          theme={{
            todayTextColor: '#3b82f6',
            arrowColor: '#3b82f6',
            selectedDayBackgroundColor: '#3b82f6',
            selectedDayTextColor: '#ffffff',
            textDayFontWeight: '600',
            textMonthFontWeight: '800',
            textDayHeaderFontWeight: '600',
            monthTextColor: '#1e293b',
            textSectionTitleColor: '#94a3b8',
            dayTextColor: '#334155',
          }}
          style={styles.calendar}
        />

        <View style={styles.eventsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.eventsTitle}>
              {new Date(selectedDate).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
              })}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{selectedDateEvents.length} Events</Text>
            </View>
          </View>

          <View style={styles.eventsList}>
            {selectedDateEvents.length === 0 ? (
              <EmptyState message="No events for this date" icon="📅" />
            ) : (
              selectedDateEvents.map((event, index) => (
                <EventCard
                  key={event._id}
                  event={event}
                  isLast={index === selectedDateEvents.length - 1}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
  },
  calendar: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    margin: 16,
    padding: 10,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  eventsContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  eventsTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
  },
  badge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '700',
  },
  eventsList: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
});

export default CalendarScreen;
