import React, { useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, TouchableOpacity, Text, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, daysLeft, statusInfo } from '../services/api';
import { checkAndNotify } from '../services/notifications';
import { Header, StatCard, ProductCard, Empty, SectionLabel } from '../components';
import { colors, spacing } from '../theme';

export default function HomeScreen({ navigation }) {
  const [products,   setProducts]   = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error,      setError]      = useState(null);

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    setError(null);
    try {
      const res = await api.getAll();
      setProducts(res.data || []);
      await checkAndNotify();
    } catch { setError('Could not reach the backend. Check Settings.'); }
    finally { setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleDelete = (product) => {
    Alert.alert('Delete', `Delete "${product.product_name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.remove(product._id); load(); }
        catch { Alert.alert('Error', 'Failed to delete.'); }
      }},
    ]);
  };

  const critical = products.filter(p => { const d=daysLeft(p.expiry_date); return d>=0&&d<=7; }).sort((a,b)=>new Date(a.expiry_date)-new Date(b.expiry_date));
  const soon     = products.filter(p => { const d=daysLeft(p.expiry_date); return d>7&&d<=30; }).sort((a,b)=>new Date(a.expiry_date)-new Date(b.expiry_date));
  const watch    = products.filter(p => { const d=daysLeft(p.expiry_date); return d>30&&d<=90; }).sort((a,b)=>new Date(a.expiry_date)-new Date(b.expiry_date));
  const safe     = products.filter(p => daysLeft(p.expiry_date) > 90).length;

  return (
    <View style={s.container}>
      <Header title="رامر زونا" subtitle="بتاع الحلويات"
        right={
          <TouchableOpacity style={s.bellBtn} onPress={() => navigation.navigate('Notifications')}>
            <Text style={{fontSize:18}}>🔔</Text>
            {critical.length > 0 && (
              <View style={s.bellBadge}><Text style={s.bellBadgeText}>{critical.length}</Text></View>
            )}
          </TouchableOpacity>
        }
      />
      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary}/>}>
        {error && (
          <View style={s.errorBanner}>
            <Text style={s.errorText}>⚠️ {error}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SettingsTab')}>
              <Text style={s.errorLink}>Open Settings</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={s.statsRow}>
          <StatCard label="Total"    value={products.length} color={colors.primary} sub="products"/>
          <StatCard label="Critical" value={critical.length} color={colors.danger}  sub="≤7 days"/>
          <StatCard label="Watch"    value={watch.length}    color={colors.warn}    sub="31–90d"/>
          <StatCard label="Safe"     value={safe}            color={colors.ok}      sub=">90d"/>
        </View>
        {critical.length > 0 && (<>
          <SectionLabel text="🔴 Critical — expires in 7 days or less"/>
          {critical.map(p => { const d=daysLeft(p.expiry_date); const {color}=statusInfo(d); return (
            <ProductCard key={p._id} product={p} daysLeft={d} statusColor={color}
              onEdit={() => navigation.navigate('EditProduct', { product: p })}
              onDelete={() => handleDelete(p)}/>
          );})}
        </>)}
        {soon.length > 0 && (<>
          <SectionLabel text="🟠 Soon — expires in 8–30 days"/>
          {soon.map(p => { const d=daysLeft(p.expiry_date); const {color}=statusInfo(d); return (
            <ProductCard key={p._id} product={p} daysLeft={d} statusColor={color}
              onEdit={() => navigation.navigate('EditProduct', { product: p })}
              onDelete={() => handleDelete(p)}/>
          );})}
        </>)}
        {watch.length > 0 && (<>
          <SectionLabel text="🟡 Watch — expires in 31–90 days"/>
          {watch.map(p => { const d=daysLeft(p.expiry_date); const {color}=statusInfo(d); return (
            <ProductCard key={p._id} product={p} daysLeft={d} statusColor={color}
              onEdit={() => navigation.navigate('EditProduct', { product: p })}
              onDelete={() => handleDelete(p)}/>
          );})}
        </>)}
        {products.length === 0 && !error && (
          <Empty icon="📦" title="No products yet" sub="Tap the + tab to add your first product"/>
        )}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: colors.bg },
  scroll:      { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingBottom: 40 },
  statsRow:    { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  bellBtn:     { position: 'relative', width: 36, height: 36, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  bellBadge:   { position: 'absolute', top: -2, right: -2, backgroundColor: '#ffeb3b', borderRadius: 8, width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  bellBadgeText: { fontSize: 9, fontWeight: '700', color: '#333' },
  errorBanner: { backgroundColor: '#fdecea', borderRadius: 10, padding: spacing.md, marginBottom: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  errorText:   { fontSize: 12, color: colors.danger, flex: 1 },
  errorLink:   { fontSize: 12, color: colors.primary, fontWeight: '700', marginLeft: 8 },
});
