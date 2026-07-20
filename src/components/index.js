import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import { colors, spacing, radius, font } from '../theme';

export function Header({ title, subtitle, right, showLogo = true }) {
  return (
    <View style={s.header}>
      <View style={s.headerLeft}>
        {showLogo && <View style={s.logoMini}><Text style={{fontSize:20}}>📦</Text></View>}
        <View>
          <Text style={s.headerTitle}>{title}</Text>
          {subtitle ? <Text style={s.headerSub}>{subtitle}</Text> : null}
        </View>
      </View>
      {right && <View>{right}</View>}
    </View>
  );
}

export function StatCard({ label, value, color, sub }) {
  return (
    <View style={[s.statCard, { borderLeftColor: color }]}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={[s.statValue, { color }]}>{value}</Text>
      {sub ? <Text style={s.statSub}>{sub}</Text> : null}
    </View>
  );
}

export function ProductCard({ product, daysLeft, statusColor, onEdit, onDelete }) {
  return (
    <View style={[s.productCard, { borderLeftColor: statusColor }]}>
      <View style={s.productInfo}>
        <Text style={s.productName}>{product.product_name}</Text>
        <Text style={s.productDate}>Expires: {product.expiry_date}</Text>
      </View>
      <View style={s.productRight}>
        <View style={[s.daysBadge, { backgroundColor: statusColor + '20' }]}>
          <Text style={[s.daysText, { color: statusColor }]}>
            {daysLeft < 0 ? 'Expired' : `${daysLeft}d`}
          </Text>
        </View>
        {(onEdit || onDelete) && (
          <View style={s.productActions}>
            {onEdit && <TouchableOpacity style={s.actionBtn} onPress={onEdit}><Text>✏️</Text></TouchableOpacity>}
            {onDelete && <TouchableOpacity style={[s.actionBtn, s.actionBtnDanger]} onPress={onDelete}><Text>🗑️</Text></TouchableOpacity>}
          </View>
        )}
      </View>
    </View>
  );
}

export function Btn({ label, onPress, variant = 'primary', disabled, loading, icon }) {
  const styles = {
    primary: { bg: colors.primary, text: '#fff' },
    ghost:   { bg: 'transparent', text: colors.primary, border: colors.primary },
    danger:  { bg: '#fdecea', text: colors.danger, border: colors.danger },
  };
  const st = styles[variant] || styles.primary;
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading}
      style={[s.btn, { backgroundColor: st.bg }, st.border ? { borderWidth: 1.5, borderColor: st.border } : null, (disabled || loading) ? s.btnDisabled : null]}
      activeOpacity={0.8}>
      {loading
        ? <ActivityIndicator color={st.text} size="small"/>
        : <Text style={[s.btnText, { color: st.text }]}>{icon ? `${icon}  ` : ''}{label}</Text>}
    </TouchableOpacity>
  );
}

export function Input({ label, ...props }) {
  return (
    <View style={s.inputWrap}>
      {label ? <Text style={s.inputLabel}>{label}</Text> : null}
      <TextInput style={s.input} placeholderTextColor={colors.muted} {...props}/>
    </View>
  );
}

export function Empty({ icon, title, sub }) {
  return (
    <View style={s.empty}>
      <Text style={s.emptyIcon}>{icon || '📦'}</Text>
      <Text style={s.emptyTitle}>{title}</Text>
      {sub ? <Text style={s.emptySub}>{sub}</Text> : null}
    </View>
  );
}

export function SectionLabel({ text }) {
  return <Text style={s.sectionLabel}>{text.toUpperCase()}</Text>;
}

const s = StyleSheet.create({
  header: { backgroundColor: colors.primary, paddingTop: 52, paddingBottom: 16, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMini: { width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: font.lg, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: font.sm, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  statCard: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderLeftWidth: 3, borderWidth: 1, borderColor: colors.border },
  statLabel: { fontSize: 9, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontSize: 28, fontWeight: '700', marginTop: 2 },
  statSub: { fontSize: 9, color: colors.muted, marginTop: 1 },
  productCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderLeftWidth: 3, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  productInfo: { flex: 1 },
  productName: { fontSize: font.base, fontWeight: '600', color: colors.text },
  productDate: { fontSize: font.sm, color: colors.muted, marginTop: 2 },
  productRight: { alignItems: 'flex-end', gap: 6 },
  daysBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  daysText: { fontSize: font.sm, fontWeight: '700' },
  productActions: { flexDirection: 'row', gap: 6 },
  actionBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#fff0ef', borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  actionBtnDanger: { backgroundColor: '#fdecea' },
  btn: { borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: spacing.lg, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  btnText: { fontSize: font.base, fontWeight: '700' },
  btnDisabled: { opacity: 0.5 },
  inputWrap: { marginBottom: spacing.md },
  inputLabel: { fontSize: 10, color: colors.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 5 },
  input: { backgroundColor: '#fff8f8', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 11, fontSize: font.base, color: colors.text },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: spacing.xl },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: font.lg, fontWeight: '600', color: colors.primary, marginBottom: 5 },
  emptySub: { fontSize: font.md, color: colors.muted, textAlign: 'center' },
  sectionLabel: { fontSize: 9, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: spacing.sm, marginTop: spacing.md },
});
