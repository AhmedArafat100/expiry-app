import React, { useState, useEffect } from 'react';
import {
  View, ScrollView, StyleSheet, Text,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { getBaseUrl, setBaseUrl, api } from '../services/api';
import { Header, Input, Btn } from '../components';
import { colors, spacing, radius } from '../theme';

export default function SettingsScreen() {
  const [url,       setUrl]       = useState('');
  const [saving,    setSaving]    = useState(false);
  const [testing,   setTesting]   = useState(false);
  const [connStatus,setConnStatus]= useState(null); // null | 'ok' | 'fail'
  const [uptime,    setUptime]    = useState(null);

  useEffect(() => {
    getBaseUrl().then(setUrl);
  }, []);

  const handleSave = async () => {
    if (!url.trim()) {
      Alert.alert('Missing URL', 'Please enter the backend URL.');
      return;
    }
    setSaving(true);
    await setBaseUrl(url.trim());
    setSaving(false);
    Alert.alert('Saved', 'Backend URL saved. Testing connection...');
    handleTest();
  };

  const handleTest = async () => {
    setTesting(true);
    setConnStatus(null);
    try {
      const res = await api.testConnection();
      setConnStatus('ok');
      setUptime(Math.floor(res.uptime));
    } catch {
      setConnStatus('fail');
    } finally {
      setTesting(false);
    }
  };

  return (
    <View style={s.container}>
      <Header title="Settings" subtitle="Backend & preferences" showLogo={false}/>

      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">

        {/* Backend URL */}
        <View style={s.card}>
          <Text style={s.cardTitle}>🔗 Backend API URL</Text>
          <Input
            label="Base URL"
            value={url}
            onChangeText={setUrl}
            placeholder="http://localhost:3000"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />

          <View style={s.endpointBox}>
            {[
              'GET  /api/products',
              'POST /api/products',
              'PUT  /api/products/:id',
              'DELETE /api/products/:id',
            ].map(ep => (
              <Text key={ep} style={s.endpoint}>{ep}</Text>
            ))}
          </View>

          {/* Connection status */}
          {connStatus && (
            <View style={[s.statusBanner,
              connStatus === 'ok' ? s.statusOk : s.statusFail]}>
              {testing
                ? <ActivityIndicator color={colors.primary} size="small"/>
                : <Text style={connStatus === 'ok' ? s.statusOkText : s.statusFailText}>
                    {connStatus === 'ok'
                      ? `✅ Connected! Uptime: ${uptime}s`
                      : '❌ Connection failed — is the backend running?'}
                  </Text>
              }
            </View>
          )}

          <View style={s.btnRow}>
            <View style={s.btnFlex}>
              <Btn label="Save & Connect" onPress={handleSave} loading={saving} icon="💾"/>
            </View>
            <TouchableOpacity style={s.testBtn} onPress={handleTest} disabled={testing}>
              {testing
                ? <ActivityIndicator color={colors.primary} size="small"/>
                : <Text style={s.testBtnText}>🔌 Test</Text>
              }
            </TouchableOpacity>
          </View>
        </View>

        {/* Branding */}
        <View style={s.brandCard}>
          <View style={s.brandLogo}>
            <Text style={s.brandEmoji}>📦</Text>
          </View>
          <View style={s.brandInfo}>
            <Text style={s.brandName}>رامر زونا</Text>
            <Text style={s.brandSub}>بتاع الحلويات</Text>
            <Text style={s.brandVersion}>Expiry Tracker v1.0</Text>
          </View>
        </View>

        {/* Stack info */}
        <View style={s.card}>
          <Text style={s.cardTitle}>⚙️ Tech Stack</Text>
          {[
            ['Mobile',    'React Native + Expo'],
            ['Backend',   'Node.js + Express'],
            ['Database',  'MongoDB Atlas'],
            ['Bot',       'Telegram (Telegraf)'],
            ['AI',        'Claude API (PDF parsing)'],
          ].map(([k, v]) => (
            <View key={k} style={s.stackRow}>
              <Text style={s.stackKey}>{k}</Text>
              <Text style={s.stackVal}>{v}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: colors.bg },
  content:       { padding: spacing.lg, paddingBottom: 48 },
  card:          { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardTitle:     { fontSize: 15, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  endpointBox:   { backgroundColor: '#fff8f8', borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.md, gap: 3 },
  endpoint:      { fontSize: 10, color: colors.muted, fontFamily: 'monospace' },
  statusBanner:  { borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.md },
  statusOk:      { backgroundColor: '#e8f8f0', borderWidth: 1, borderColor: '#a9dfbf' },
  statusFail:    { backgroundColor: '#fdecea', borderWidth: 1, borderColor: '#f5c0bc' },
  statusOkText:  { fontSize: 12, color: colors.ok, fontWeight: '600' },
  statusFailText:{ fontSize: 12, color: colors.danger, fontWeight: '600' },
  btnRow:        { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  btnFlex:       { flex: 1 },
  testBtn:       { height: 46, paddingHorizontal: spacing.md, borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  testBtnText:   { color: colors.primary, fontWeight: '700', fontSize: 13 },
  brandCard:     { backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  brandLogo:     { width: 56, height: 56, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  brandEmoji:    { fontSize: 28 },
  brandInfo:     { flex: 1 },
  brandName:     { fontSize: 18, fontWeight: '700', color: '#fff' },
  brandSub:      { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  brandVersion:  { fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  stackRow:      { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  stackKey:      { fontSize: 12, color: colors.muted, fontWeight: '600' },
  stackVal:      { fontSize: 12, color: colors.text },
});
