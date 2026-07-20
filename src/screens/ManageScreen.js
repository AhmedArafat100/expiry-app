import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, TextInput, Text, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, daysLeft, statusInfo } from '../services/api';
import { Header, ProductCard, Empty } from '../components';
import { colors, spacing } from '../theme';

export default function ManageScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [search,   setSearch]   = useState('');

  const load = useCallback(async () => {
    try { const res = await api.getAll(); setProducts(res.data || []); } catch {}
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

  const filtered = products
    .filter(p => p.product_name.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => new Date(a.expiry_date) - new Date(b.expiry_date));

  return (
    <View style={s.container}>
      <Header title="All Products" subtitle={`${products.length} total`} showLogo={false}
        right={<TouchableOpacity style={s.refreshBtn} onPress={load}><Text style={{fontSize:16}}>🔄</Text></TouchableOpacity>}/>
      <View style={s.searchWrap}>
        <Text style={{fontSize:16}}>🔍</Text>
        <TextInput style={s.searchInput} placeholder="Search products..." placeholderTextColor={colors.muted} value={search} onChangeText={setSearch}/>
        {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')}><Text style={{fontSize:14,color:colors.muted,padding:4}}>✕</Text></TouchableOpacity>}
      </View>
      <FlatList data={filtered} keyExtractor={p => p._id} contentContainerStyle={s.list}
        ListEmptyComponent={<Empty icon="📦" title={search ? 'No results' : 'No products yet'} sub={search ? 'Try a different search' : 'Add products from the + tab'}/>}
        renderItem={({ item }) => {
          const d = daysLeft(item.expiry_date);
          const { color } = statusInfo(d);
          return <ProductCard product={item} daysLeft={d} statusColor={color}
            onEdit={() => navigation.navigate('EditProduct', { product: item })}
            onDelete={() => handleDelete(item)}/>;
        }}/>
    </View>
  );
}
const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: colors.bg },
  refreshBtn:  { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, margin: spacing.lg, marginBottom: 0, borderRadius: 10, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, gap: 8 },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: colors.text },
  list:        { padding: spacing.lg, paddingBottom: 48 },
});
