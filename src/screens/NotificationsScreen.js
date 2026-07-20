import React, { useState, useCallback } from 'react';
import {
  View, ScrollView, StyleSheet, Text,
  TouchableOpacity, Switch, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, daysLeft, statusInfo } from '../services/api';
import {
  registerForPushNotifications,
  scheduleDailyCheck,
  sendExpiryAlert,
} from '../services/notifications';
import { Header, SectionLabel, Empty } from '../components';
import { colors, spacing, radius } from '../theme';

export default function NotificationsScreen() {
  const [expiring,       setExpiring]       = useState([]);
  const [notifEnabled,   setNotifEnabled]   = useState(false);
  const [loading,        setLoading]        = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getExpiring(90);
      setExpiring(res.data || []);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggleNotifications = async (val) => {
    if (val) {
      const granted = await registerForPushNotifications();
      if (!granted) {
        Alert.alert(
          'Permission denied',
          'Enable notifications in your phone settings to receive expiry alerts.'
        );
        return;
      }
      await scheduleDailyCheck();
      setNotifEnabled(true);
      Alert.alert('Notifications enabled', 'You will receive a daily report at 9:00 AM.');
    } else {
      setNotifEnabled(false);
    }
  };

  const testNotification = async () => {
    const granted = await registerForPushNotifications();
    if (!granted) {
      Alert.alert('Permission denied', 'Enable notifications in your phone settings first.');
      return;
    }
    if (expiring.length === 0) {
      Alert.alert('No expiring products', 'There are no products expiring within 90 days.');
      return;
    }
    await sendExpiryAlert(expiring);
    Alert.alert('Test sent!', 'Check your notification panel.');
  };

  const critical = expiring.filter(p => daysLeft(p.expiry_date) <= 7);
  const soon     = expiring.filter(p => { const d = daysLeft(p.expiry_date); return d > 7 && d <= 30; });
  const watch    = expiring.filter(p => daysLeft(p.expiry_date) > 30);

  return (
    <View style={s.container}>
      <Header title="Notifications" subtitle="Expiry alerts & settings" showLogo={false}/>

      <ScrollView contentContainerStyle={s.content}>

        {/* Settings card */}
        <View style={s.card}>
          <Text style={s.cardTitle}>🔔 Push Notifications</Text>

          <View style={s.settingRow}>
            <View style={s.settingInfo}>
              <Text style={s.settingLabel}>Daily expiry report</Text>
              <Text style={s.settingDesc}>Receive a report every day at 9:00 AM</Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={toggleNotifications}
              trackColor={{ false: '#ddd', true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity style={s.testBtn} onPress={testNotification}>
            <Text style={s.testBtnText}>🔔  Send Test Notification</Text>
          </TouchableOpacity>
        </View>

        {/* Summary */}
        {expiring.length > 0 && (
          <View style={s.summaryCard}>
            <Text style={s.summaryTitle}>📊 Current Alert Summary</Text>
            <View style={s.summaryRow}>
              <View style={[s.summaryBadge, { backgroundColor: colors.danger + '20' }]}>
                <Text style={[s.summaryNum, { color: colors.danger }]}>{critical.length}</Text>
                <Text style={s.summaryLabel}>Critical</Text>
              </View>
              <View style={[s.summaryBadge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[s.summaryNum, { color: colors.primary }]}>{soon.length}</Text>
                <Text style={s.summaryLabel}>Soon</Text>
              </View>
              <View style={[s.summaryBadge, { backgroundColor: colors.warn + '20' }]}>
                <Text style={[s.summaryNum, { color: colors.warn }]}>{watch.length}</Text>
                <Text style={s.summaryLabel}>Watch</Text>
              </View>
            </View>
          </View>
        )}

        {/* Critical products */}
        {critical.length > 0 && (
          <>
            <SectionLabel text="🔴 Critical — act now"/>
            {critical.map(p => {
              const d = daysLeft(p.expiry_date);
              const { color } = statusInfo(d);
              return (
                <View key={p._id} style={[s.alertCard, { borderLeftColor: color }]}>
                  <View style={[s.alertIcon, { backgroundColor: color + '20' }]}>
                    <Text style={{ fontSize: 18 }}>⚠️</Text>
                  </View>
                  <View style={s.alertInfo}>
                    <Text style={s.alertName}>{p.product_name}</Text>
                    <Text style={s.alertDate}>Expires {p.expiry_date}</Text>
                  </View>
                  <View style={[s.alertBadge, { backgroundColor: color + '20' }]}>
                    <Text style={[s.alertDays, { color }]}>{d}d</Text>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Soon */}
        {soon.length > 0 && (
          <>
            <SectionLabel text="🟠 Soon — plan ahead"/>
            {soon.map(p => {
              const d = daysLeft(p.expiry_date);
              const { color } = statusInfo(d);
              return (
                <View key={p._id} style={[s.alertCard, { borderLeftColor: color }]}>
                  <View style={[s.alertIcon, { backgroundColor: color + '20' }]}>
                    <Text style={{ fontSize: 18 }}>📦</Text>
                  </View>
                  <View style={s.alertInfo}>
                    <Text style={s.alertName}>{p.product_name}</Text>
                    <Text style={s.alertDate}>Expires {p.expiry_date}</Text>
                  </View>
                  <View style={[s.alertBadge, { backgroundColor: color + '20' }]}>
                    <Text style={[s.alertDays, { color }]}>{d}d</Text>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Watch */}
        {watch.length > 0 && (
          <>
            <SectionLabel text="🟡 Watch — keep an eye on it"/>
            {watch.map(p => {
              const d = daysLeft(p.expiry_date);
              const { color } = statusInfo(d);
              return (
                <View key={p._id} style={[s.alertCard, { borderLeftColor: color }]}>
                  <View style={[s.alertIcon, { backgroundColor: color + '15' }]}>
                    <Text style={{ fontSize: 18 }}>📅</Text>
                  </View>
                  <View style={s.alertInfo}>
                    <Text style={s.alertName}>{p.product_name}</Text>
                    <Text style={s.alertDate}>Expires {p.expiry_date}</Text>
                  </View>
                  <View style={[s.alertBadge, { backgroundColor: color + '20' }]}>
                    <Text style={[s.alertDays, { color }]}>{d}d</Text>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {!loading && expiring.length === 0 && (
          <Empty
            icon="✅"
            title="All clear!"
            sub="No products expiring within 90 days"
          />
        )}

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: colors.bg },
  content:      { padding: spacing.lg, paddingBottom: 48 },
  card:         { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardTitle:    { fontSize: 15, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  settingRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  settingInfo:  { flex: 1, marginRight: spacing.md },
  settingLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  settingDesc:  { fontSize: 11, color: colors.muted, marginTop: 2 },
  testBtn:      { backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.sm, paddingVertical: 11, alignItems: 'center' },
  testBtnText:  { color: colors.primary, fontWeight: '700', fontSize: 13 },
  summaryCard:  { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  summaryTitle: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: spacing.md },
  summaryRow:   { flexDirection: 'row', gap: 10 },
  summaryBadge: { flex: 1, borderRadius: radius.sm, padding: spacing.md, alignItems: 'center' },
  summaryNum:   { fontSize: 24, fontWeight: '700' },
  summaryLabel: { fontSize: 10, color: colors.muted, marginTop: 2 },
  alertCard:    { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  alertIcon:    { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  alertInfo:    { flex: 1 },
  alertName:    { fontSize: 13, fontWeight: '600', color: colors.text },
  alertDate:    { fontSize: 11, color: colors.muted, marginTop: 2 },
  alertBadge:   { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  alertDays:    { fontSize: 12, fontWeight: '700' },
});
