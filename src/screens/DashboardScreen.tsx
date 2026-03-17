import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Platform,
  Modal,
  Dimensions,
  Image,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchEvents } from '../redux/slices/eventSlice';
import EventCard from '../components/EventCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

const DashboardScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { events, loading } = useAppSelector((state) => state.events);
  const [activeTab, setActiveTab] = useState<'Today' | 'Week' | 'Month'>('Today');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSyncOptions, setShowSyncOptions] = useState(false);
  const weekSelectorRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadEvents();
    // Scroll to today on initial load after a short delay to ensure layout is ready
    setTimeout(scrollToToday, 500);
  }, []);

  const { width: screenWidth } = Dimensions.get('window');
  const DAY_WIDTH = 64; // btn 54 + margin 10

  const scrollToToday = () => {
    if (activeTab === 'Today' || activeTab === 'Week') {
      const today = new Date();
      if (selectedDate.getMonth() === today.getMonth() && selectedDate.getFullYear() === today.getFullYear()) {
        const todayIdx = today.getDate() - 1;
        const scrollX = (todayIdx * DAY_WIDTH) - (screenWidth / 2) + (DAY_WIDTH / 2);
        weekSelectorRef.current?.scrollTo({ x: Math.max(0, scrollX), animated: true });
      }
    }
  };

  const loadEvents = async () => {
    await dispatch(fetchEvents());
  };

  const filteredEvents = events.filter((event: any) => {
    const eventDate = new Date(event.date);
    const selDate = new Date(selectedDate);

    if (activeTab === 'Today') {
      return eventDate.toDateString() === selDate.toDateString();
    } else if (activeTab === 'Week') {
      const startOfWeek = new Date(selDate);
      startOfWeek.setDate(selDate.getDate() - selDate.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      // Reset hours for comparison
      startOfWeek.setHours(0, 0, 0, 0);
      endOfWeek.setHours(23, 59, 59, 999);

      return eventDate >= startOfWeek && eventDate <= endOfWeek;
    } else {
      return eventDate.getMonth() === selDate.getMonth() &&
        eventDate.getFullYear() === selDate.getFullYear();
    }
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const goToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    // When clicking "Today", ensure we scroll to current date position
    setTimeout(scrollToToday, 100);
  };

  const goToNextPeriod = () => {
    const next = new Date(selectedDate);
    if (activeTab === 'Today') {
      next.setDate(next.getDate() + 1);
    } else if (activeTab === 'Week') {
      next.setDate(next.getDate() + 7);
    } else {
      next.setMonth(next.getMonth() + 1);
    }
    setSelectedDate(next);
  };

  const goToPrevPeriod = () => {
    const prev = new Date(selectedDate);
    if (activeTab === 'Today') {
      prev.setDate(prev.getDate() - 1);
    } else if (activeTab === 'Week') {
      prev.setDate(prev.getDate() - 7);
    } else {
      prev.setMonth(prev.getMonth() - 1);
    }
    setSelectedDate(prev);
  };

  // Generate days based on currently selected month for all views
  const getDisplayDays = () => {
    const days = [];
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    for (let i = 1; i <= lastDay; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const allMonths = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const handleMonthPress = (monthIdx: number) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(monthIdx);
    // Optional: if it's the current year and current month, you could set it to "today"
    // otherwise, first day of that month is usually expected
    const today = new Date();
    if (newDate.getFullYear() === today.getFullYear() && monthIdx === today.getMonth()) {
      setSelectedDate(today);
    } else {
      newDate.setDate(1);
      setSelectedDate(newDate);
    }
  };

  const displayDays = getDisplayDays();

  if (loading && !refreshing) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.topHeader}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons name="calendar-clock" size={32} color="#1e293b" />
          <Text style={styles.logoText}>SyncAll</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.syncBtn}
            onPress={() => setShowSyncOptions(true)}
          >
            <Image
              source={require('../../assets/syncall_logo.png')}
              style={styles.syncBtnImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={() => setShowNotifications(true)}
          >
            <Ionicons name="notifications" size={24} color="#3b82f6" />
            {events.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{events.slice(0, 5).length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Sync Options Modal */}
      <Modal
        visible={showSyncOptions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSyncOptions(false)}
      >
        <TouchableOpacity
          style={styles.notifOverlay}
          activeOpacity={1}
          onPress={() => setShowSyncOptions(false)}
        >
          <View style={styles.syncOptionsContent}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifTitle}>Sync Options</Text>
              <TouchableOpacity onPress={() => setShowSyncOptions(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
            <View style={styles.syncOptionsContainer}>
              <TouchableOpacity style={styles.syncOptionBtn} onPress={() => setShowSyncOptions(false)}>
                <View style={[styles.syncIconContainer, { backgroundColor: '#e0f2fe' }]}>
                  <MaterialCommunityIcons name="microsoft" size={24} color="#00a4ef" />
                </View>
                <View style={styles.syncOptionTextContainer}>
                  <Text style={styles.syncOptionText}>Microsoft Calendar</Text>
                  <Text style={styles.syncOptionSubtext}>Connect work schedule</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.syncOptionBtn} onPress={() => setShowSyncOptions(false)}>
                <View style={[styles.syncIconContainer, { backgroundColor: '#fef3c7' }]}>
                  <MaterialCommunityIcons name="school" size={24} color="#f59e0b" />
                </View>
                <View style={styles.syncOptionTextContainer}>
                  <Text style={styles.syncOptionText}>Courselink</Text>
                  <Text style={styles.syncOptionSubtext}>Import assignments</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.syncOptionBtn, styles.syncOptionBtnNoBorder]} onPress={() => setShowSyncOptions(false)}>
                <View style={[styles.syncIconContainer, { backgroundColor: '#fee2e2' }]}>
                  <MaterialCommunityIcons name="google" size={24} color="#ea4335" />
                </View>
                <View style={styles.syncOptionTextContainer}>
                  <Text style={styles.syncOptionText}>Google</Text>
                  <Text style={styles.syncOptionSubtext}>Sync personal events</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        visible={showNotifications}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNotifications(false)}
      >
        <TouchableOpacity
          style={styles.notifOverlay}
          activeOpacity={1}
          onPress={() => setShowNotifications(false)}
        >
          <View style={styles.notifContent}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifTitle}>Recent Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.notifList}>
              {events.slice(0, 5).map((event) => (
                <View key={event._id} style={styles.notifItem}>
                  <View style={[styles.notifDot, { backgroundColor: event.category === 'School' ? '#3b82f6' : event.category === 'Work' ? '#f59e0b' : '#ec4899' }]} />
                  <View style={styles.notifTextContainer}>
                    <Text style={styles.notifItemTitle}>{event.title}</Text>
                    <Text style={styles.notifItemTime}>
                      {new Date(event.date).toLocaleDateString([], { month: 'short', day: 'numeric' })} at {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              ))}
              {events.length === 0 && (
                <Text style={styles.notifEmpty}>No recent notifications</Text>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.greeting}>Welcome, {user?.name || 'Alex'}!</Text>
          <Text style={styles.subDate}>
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>

        {/* Filters Card */}
        <View style={styles.filtersCard}>
          <View style={styles.tabsRow}>
            <View style={styles.tabs}>
              {(['Today', 'Week', 'Month'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, activeTab === tab && styles.activeTab]}
                  onPress={() => {
                    setActiveTab(tab);
                    if (tab === 'Today') {
                      goToToday();
                    }
                  }}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.utilityBtns}>
              <TouchableOpacity style={styles.utilBtn} onPress={goToPrevPeriod}>
                <Ionicons name="chevron-back" size={20} color="#64748b" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.utilBtn} onPress={goToNextPeriod}>
                <Ionicons name="chevron-forward" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Month Selector (Visible only when Month tab is active) */}
          {activeTab === 'Month' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.monthSelector}
              style={{ marginTop: 15 }}
            >
              {allMonths.map((month, idx) => {
                const isSelected = selectedDate.getMonth() === idx;
                return (
                  <TouchableOpacity
                    key={month}
                    style={[styles.monthBtn, isSelected && styles.activeMonthBtn]}
                    onPress={() => handleMonthPress(idx)}
                  >
                    <Text style={[styles.monthText, isSelected && styles.activeMonthText]}>
                      {month}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* Month Indicator Text (Visible only in Today/Week tabs) */}
          {activeTab !== 'Month' && (
            <Text style={styles.monthIndicatorText}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
          )}

          {/* Day Selector (Visible only when Today or Week tab is active) */}
          {activeTab !== 'Month' && (
            <ScrollView
              ref={weekSelectorRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weekSelector}
            >
              {displayDays.map((day, idx) => {
                const isSelected = day.toDateString() === selectedDate.toDateString();
                const isToday = day.toDateString() === new Date().toDateString();
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.dayBtn,
                      isSelected && styles.activeDayBtn,
                      isToday && !isSelected && styles.todayBtn
                    ]}
                    onPress={() => setSelectedDate(new Date(day))}
                  >
                    <Text style={[styles.dayLabel, isSelected && styles.activeDayLabel]}>
                      {day.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 3)}
                    </Text>
                    <Text style={[styles.dayNum, isSelected && styles.activeDayLabel]}>
                      {day.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Timeline Section */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineTitle}>
              {activeTab === 'Today'
                ? `Today, ${selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
                : activeTab === 'Week'
                  ? 'This Week'
                  : 'This Month'}
            </Text>
            <TouchableOpacity>
              <Ionicons name="ellipsis-horizontal" size={20} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <View style={styles.eventsList}>
            {filteredEvents.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No events scheduled</Text>
              </View>
            ) : (
              filteredEvents.map((event: any, index: number) => (
                <EventCard
                  key={event._id}
                  event={event}
                  isLast={index === filteredEvents.length - 1}
                  onPress={() => navigation.navigate('Tasks', { category: event.category })}
                />
              ))
            )}
          </View>

          <TouchableOpacity
            style={styles.quickAddBtn}
            onPress={() => navigation.navigate('Add')}
          >
            <Text style={styles.quickAddText}>Quick Add</Text>
            <Ionicons name="play" size={12} color="#fff" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        {/* Extra space for bottom nav */}
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 30,
    paddingBottom: 15,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e3a8a',
    marginLeft: 6,
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginRight: 10,
    overflow: 'hidden',
  },
  syncBtnImage: {
    width: '100%',
    height: '100%',
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ef4444',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  badgeText: {
    display: 'none',
  },
  welcomeSection: {
    paddingHorizontal: 24,
    paddingVertical: 15,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: -1,
  },
  subDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 4,
  },
  filtersCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 15,
    borderRadius: 24,
    padding: 16,
    elevation: 4,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  activeTabText: {
    color: '#fff',
  },
  utilityBtns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  utilBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  weekSelector: {
    flexDirection: 'row',
    marginTop: 20,
    paddingHorizontal: 4,
    paddingBottom: 5,
  },
  dayBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    width: 54,
    marginRight: 10,
    backgroundColor: '#f8fafc',
  },
  activeDayBtn: {
    backgroundColor: '#3b82f6',
    elevation: 4,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dayLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  dayNum: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1e293b',
  },
  activeDayLabel: {
    color: '#fff',
  },
  todayBtn: {
    borderColor: '#3b82f6',
    borderWidth: 1.5,
    backgroundColor: '#eff6ff',
  },
  monthSelector: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingBottom: 5,
  },
  monthBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    width: 54,
    marginRight: 10,
    backgroundColor: '#f8fafc',
  },
  activeMonthBtn: {
    backgroundColor: '#1e293b',
    elevation: 4,
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  monthText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  activeMonthText: {
    color: '#fff',
  },
  monthIndicatorText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94a3b8',
    textTransform: 'uppercase',
    marginLeft: 8,
    marginTop: 15,
    marginBottom: 5,
    letterSpacing: 1,
  },
  timelineCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 24,
    padding: 20,
    elevation: 4,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
  },
  eventsList: {
    marginLeft: 0,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  quickAddBtn: {
    position: 'absolute',
    bottom: -10,
    right: 0,
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    elevation: 5,
    zIndex: 10,
  },
  quickAddText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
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
    justifyContent: 'flex-end',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalDoneText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '700',
  },
  notifOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    paddingRight: 20,
  },
  notifContent: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 15,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 10,
  },
  notifTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1e293b',
  },
  notifList: {
    maxHeight: 300,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 5,
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  notifTextContainer: {
    flex: 1,
  },
  notifItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  notifItemTime: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  notifEmpty: {
    textAlign: 'center',
    color: '#94a3b8',
    paddingVertical: 10,
  },
  syncOptionsContent: {
    width: 320,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    elevation: 10,
    shadowRadius: 20,
  },
  syncOptionsContainer: {
    paddingTop: 5,
  },
  syncOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  syncOptionBtnNoBorder: {
    borderBottomWidth: 0,
    paddingBottom: 8,
  },
  syncIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  syncOptionTextContainer: {
    flex: 1,
  },
  syncOptionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  syncOptionSubtext: {
    fontSize: 13,
    color: '#64748b',
  },
});

export default DashboardScreen;
