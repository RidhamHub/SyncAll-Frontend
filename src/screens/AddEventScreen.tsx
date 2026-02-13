import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView,
  SafeAreaView,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppDispatch } from '../redux/hooks';
import { createEvent } from '../redux/slices/eventSlice';
import { requestNotificationPermission, scheduleNotification } from '../utils/notifications';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const AddEventScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'School' | 'Work' | 'Personal'>('Personal');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [reminderMinutes, setReminderMinutes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setDate(selectedDate);
      // Automatically move end date to match start date if end date is now before start date
      if (endDate < selectedDate) {
        setEndDate(selectedDate);
      }
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }

    if (selectedTime) {
      setTime(selectedTime);
      // If end time is before start time on the same day, nudge end time forward
      if (date.toDateString() === endDate.toDateString() && endTime <= selectedTime) {
        const nextHour = new Date(selectedTime);
        nextHour.setHours(nextHour.getHours() + 1);
        setEndTime(nextHour);
      }
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndDatePicker(false);
    }

    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const handleEndTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndTimePicker(false);
    }

    if (selectedTime) {
      setEndTime(selectedTime);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);

    try {
      // Combine date and time
      const eventDateTime = new Date(date);
      eventDateTime.setHours(time.getHours());
      eventDateTime.setMinutes(time.getMinutes());
      eventDateTime.setSeconds(0);

      const eventEndDateTime = new Date(endDate);
      eventEndDateTime.setHours(endTime.getHours());
      eventEndDateTime.setMinutes(endTime.getMinutes());
      eventEndDateTime.setSeconds(0);

      if (eventEndDateTime <= eventDateTime) {
        Alert.alert('Error', 'End time must be after start time');
        setLoading(false);
        return;
      }

      // Calculate reminder time
      let reminderTime: Date | undefined;
      let finalReminderValue: number | null = null;

      const mins = parseInt(reminderMinutes);
      if (!isNaN(mins) && mins > 0) {
        finalReminderValue = mins;
        reminderTime = new Date(eventDateTime);
        reminderTime.setMinutes(reminderTime.getMinutes() - finalReminderValue);
      }

      const eventData = {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        location: location.trim() || undefined,
        date: eventDateTime.toISOString(),
        endDate: eventEndDateTime.toISOString(),
        reminderTime: reminderTime?.toISOString(),
      };

      const result = await dispatch(createEvent(eventData));

      if (createEvent.fulfilled.match(result)) {
        Alert.alert('Success', 'Event created successfully', [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setTitle('');
              setDescription('');
              setLocation('');
              setDate(new Date());
              setTime(new Date());
              setReminderMinutes('');
              navigation.goBack();
            },
          },
        ]);

        // Schedule notification if reminder is set (non-blocking)
        if (finalReminderValue !== null && reminderTime && reminderTime > new Date()) {
          try {
            await scheduleNotification(
              title.trim(),
              `Event: ${title.trim()}${location ? ` at ${location}` : ''}`,
              reminderTime
            );
          } catch (notifError) {
            console.error('Failed to schedule notification:', notifError);
          }
        }
      } else {
        Alert.alert('Error', result.payload as string || 'Failed to create event');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const renderPicker = (
    show: boolean,
    setShow: (val: boolean) => void,
    value: Date,
    onChange: (event: any, date?: Date) => void,
    mode: 'date' | 'time',
    minimumDate?: Date
  ) => {
    if (!show) return null;

    if (Platform.OS === 'ios') {
      return (
        <Modal transparent animationType="fade" visible={show}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShow(false)}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{mode === 'date' ? 'Select Date' : 'Select Time'}</Text>
                <TouchableOpacity onPress={() => setShow(false)}>
                  <Text style={styles.modalDoneText}>Done</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.pickerContainer}>
                <DateTimePicker
                  value={value}
                  mode={mode}
                  display="spinner"
                  onChange={onChange}
                  minimumDate={minimumDate}
                  textColor="#1e293b"
                  themeVariant="light"
                />
              </View>
            </View>
          </TouchableOpacity>
        </Modal>
      );
    }

    return (
      <DateTimePicker
        value={value}
        mode={mode}
        display={mode === 'time' ? 'clock' : 'calendar'}
        onChange={onChange}
        minimumDate={minimumDate}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#1e293b" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>New Event</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter event title"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter event description"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.categoryContainer}>
                {[
                  { name: 'School' as const, icon: 'school-outline', color: '#3b82f6', bg: '#dbeafe' },
                  { name: 'Work' as const, icon: 'briefcase-outline', color: '#f59e0b', bg: '#fef3c7' },
                  { name: 'Personal' as const, icon: 'heart-outline', color: '#ec4899', bg: '#fce7f3' }
                ].map((cat) => (
                  <TouchableOpacity
                    key={cat.name}
                    style={[
                      styles.categoryButton,
                      category === cat.name && { borderColor: cat.color, backgroundColor: cat.bg, borderWidth: 2 },
                    ]}
                    onPress={() => setCategory(cat.name)}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={20}
                      color={category === cat.name ? cat.color : '#94a3b8'}
                      style={{ marginBottom: 4 }}
                    />
                    <Text
                      style={[
                        styles.categoryButtonText,
                        category === cat.name && { color: cat.color, fontWeight: '700' },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter event location"
                value={location}
                onChangeText={setLocation}
              />
            </View>

            <View style={styles.dateTimeRow}>
              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.label}>Start Date *</Text>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.pickerText}>{formatDate(date)}</Text>
                </TouchableOpacity>
                {renderPicker(showDatePicker, setShowDatePicker, date, handleDateChange, 'date', new Date())}
              </View>

              <View style={[styles.inputContainer, { flex: 1, marginLeft: 12 }]}>
                <Text style={styles.label}>Start Time *</Text>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={styles.pickerText}>{formatTime(time)}</Text>
                </TouchableOpacity>
                {renderPicker(showTimePicker, setShowTimePicker, time, handleTimeChange, 'time')}
              </View>
            </View>

            <View style={styles.dateTimeRow}>
              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.label}>End Date *</Text>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Text style={styles.pickerText}>{formatDate(endDate)}</Text>
                </TouchableOpacity>
                {renderPicker(showEndDatePicker, setShowEndDatePicker, endDate, handleEndDateChange, 'date', date)}
              </View>

              <View style={[styles.inputContainer, { flex: 1, marginLeft: 12 }]}>
                <Text style={styles.label}>End Time *</Text>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Text style={styles.pickerText}>{formatTime(endTime)}</Text>
                </TouchableOpacity>
                {renderPicker(showEndTimePicker, setShowEndTimePicker, endTime, handleEndTimeChange, 'time')}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Reminder (Minutes before)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 10"
                keyboardType="numeric"
                value={reminderMinutes}
                onChangeText={setReminderMinutes}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.submitButtonText}>
                {loading ? 'Creating...' : 'Create Event'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
    marginTop: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 24,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  categoryButtonActive: {
    borderColor: '#6366f1',
    backgroundColor: '#6366f1',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  categoryButtonTextActive: {
    color: '#ffffff',
  },
  pickerButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
  },
  reminderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  reminderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  reminderButtonActive: {
    borderColor: '#6366f1',
    backgroundColor: '#6366f1',
  },
  reminderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  reminderButtonTextActive: {
    color: '#ffffff',
  },
  submitButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  modalDoneText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '800',
  },
  pickerContainer: {
    height: 220,
    justifyContent: 'center',
  },
});

export default AddEventScreen;
