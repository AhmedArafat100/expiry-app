import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { api } from '../services/api';
import { Header, Input, Btn } from '../components';
import { colors, spacing, radius } from '../theme';

export default function EditProductScreen({ navigation, route }) {
  const { product } = route.params;
  const [name,    setName]    = useState(product.product_name);
  const [date,    setDate]    = useState(product.expiry_date);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !date.trim()) { Alert.alert('Missing fields', 'Please fill in all fields.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { Alert.alert('Invalid date', 'Use YYYY-MM-DD'); return; }
    setLoading(true);
    try {
      await api.update(product._id, { product_name: name.trim(), expiry_date: date.trim() });
      Alert.alert('Updated!', `"${name}" was updated.`, [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) { Alert.alert('Error', e.message || 'Failed to update.'); }
    finally { setLoading(false); }
  };

  return (
    <View style={s.container}>
      <Header title="Edit Product" subtitle={product.product_name} showLogo={false}/>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <Input label="Product Name" value={name} onChangeText={setName} placeholder="Product name"/>
          <Input label="Expiry Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" keyboardType="numeric"/>
          <Btn label="Save Changes" onPress={handleSave} loading={loading} icon="💾"/>
          <View style={{height:spacing.sm}}/>
          <Btn label="Cancel" onPress={() => navigation.goBack()} variant="ghost"/>
        </View>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content:   { padding: spacing.lg },
  card:      { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
});
