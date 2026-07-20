import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { api, today } from '../services/api';
import { Header, Btn, Input } from '../components';
import { colors, spacing, radius } from '../theme';

export default function AddProductScreen({ navigation }) {
  const [name,      setName]      = useState('');
  const [date,      setDate]      = useState('');
  const [loading,   setLoading]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName,  setFileName]  = useState(null);
  const [fileObj,   setFileObj]   = useState(null);

  const handleAdd = async () => {
    if (!name.trim() || !date.trim()) { Alert.alert('Missing fields', 'Please enter product name and expiry date.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { Alert.alert('Invalid date', 'Use YYYY-MM-DD format'); return; }
    setLoading(true);
    try {
      await api.add({ product_name: name.trim(), expiry_date: date.trim(), added_on: today() });
      Alert.alert('Added!', `"${name}" added successfully.`, [
        { text: 'Add another', onPress: () => { setName(''); setDate(''); } },
        { text: 'Go to Home', onPress: () => navigation.navigate('HomeTab') },
      ]);
    } catch (e) { Alert.alert('Error', e.message || 'Failed to add product.'); }
    finally { setLoading(false); }
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['text/csv','application/pdf'], copyToCacheDirectory: true });
      if (!result.canceled && result.assets?.length > 0) {
        const file = result.assets[0];
        setFileName(file.name);
        setFileObj(file);
      }
    } catch { Alert.alert('Error', 'Could not pick file.'); }
  };

  const handleUpload = async () => {
    if (!fileObj) { Alert.alert('No file', 'Please select a file first.'); return; }
    setUploading(true);
    try {
      const res = await api.upload(fileObj);
      Alert.alert('Uploaded!', `${res.count} product(s) imported!`, [
        { text: 'Go to Home', onPress: () => navigation.navigate('HomeTab') }
      ]);
      setFileName(null); setFileObj(null);
    } catch (e) { Alert.alert('Upload failed', e.message || 'Could not process the file.'); }
    finally { setUploading(false); }
  };

  return (
    <View style={s.container}>
      <Header title="Add Product" subtitle="Manual entry or file upload" showLogo={false}/>
      <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <Text style={s.cardTitle}>✏️ Manual Entry</Text>
          <Input label="Product Name" value={name} onChangeText={setName} placeholder="e.g. Strawberry Cake Mix"/>
          <Input label="Expiry Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="e.g. 2025-08-15" keyboardType="numeric"/>
          <Btn label="Add Product" onPress={handleAdd} loading={loading} icon="➕"/>
        </View>

        <View style={s.divider}>
          <View style={s.dividerLine}/><Text style={s.dividerText}>or scan barcode</Text><View style={s.dividerLine}/>
        </View>

        <TouchableOpacity style={s.scanBtn} onPress={() => navigation.navigate('Scanner', {
          onScanned: (scannedName) => { setName(scannedName); navigation.goBack(); }
        })} activeOpacity={0.85}>
          <Text style={{fontSize:28}}>📷</Text>
          <View>
            <Text style={s.scanTitle}>Scan Barcode</Text>
            <Text style={s.scanSub}>Auto-fills product name</Text>
          </View>
        </TouchableOpacity>

        <View style={s.divider}>
          <View style={s.dividerLine}/><Text style={s.dividerText}>or upload a file</Text><View style={s.dividerLine}/>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>📄 Upload CSV or PDF</Text>
          <Text style={s.hint}>CSV: product_name, expiry_date{'\n'}PDF: Claude AI extracts products automatically</Text>
          <TouchableOpacity style={s.filePicker} onPress={handlePickFile}>
            <Text style={{fontSize:20}}>📂</Text>
            <Text style={s.filePickerText} numberOfLines={1}>{fileName || 'Tap to select a file...'}</Text>
          </TouchableOpacity>
          <View style={{height:spacing.sm}}/>
          <Btn label={uploading ? 'Uploading...' : 'Upload File'} onPress={handleUpload} loading={uploading} icon="📤" disabled={!fileObj}/>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: colors.bg },
  scroll:         { flex: 1 },
  content:        { padding: spacing.lg, paddingBottom: 48 },
  card:           { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardTitle:      { fontSize: 15, fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  hint:           { fontSize: 11, color: colors.muted, marginBottom: spacing.md, lineHeight: 17 },
  divider:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: spacing.md },
  dividerLine:    { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText:    { fontSize: 11, color: colors.muted },
  scanBtn:        { backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: spacing.md },
  scanTitle:      { fontSize: 15, fontWeight: '700', color: '#fff' },
  scanSub:        { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  filePicker:     { backgroundColor: '#fff8f8', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 10 },
  filePickerText: { fontSize: 13, color: colors.muted, flex: 1 },
});
