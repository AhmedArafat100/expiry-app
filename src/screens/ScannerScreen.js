import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Vibration } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, spacing } from '../theme';

export default function ScannerScreen({ navigation, route }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [flash,   setFlash]   = useState(false);
  const [result,  setResult]  = useState(null);
  const [looking, setLooking] = useState(false);
  const onScanned = route.params?.onScanned;

  useEffect(() => { if (!permission?.granted) requestPermission(); }, []);

  const handleBarcode = async ({ data }) => {
    if (scanned) return;
    setScanned(true);
    Vibration.vibrate(100);
    setLooking(true);
    try {
      const res  = await fetch(`https://world.openfoodfacts.org/api/v0/product/${data}.json`);
      const json = await res.json();
      const name = json?.product?.product_name || json?.product?.product_name_en || null;
      setResult({ barcode: data, name: name || `Product (${data})`, found: !!name });
    } catch {
      setResult({ barcode: data, name: `Product (${data})`, found: false });
    } finally { setLooking(false); }
  };

  if (!permission?.granted) {
    return (
      <View style={s.center}>
        <Text style={s.permTitle}>Camera permission needed</Text>
        <TouchableOpacity style={s.permBtn} onPress={requestPermission}>
          <Text style={s.permBtnText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={flash}
        onBarcodeScanned={scanned ? undefined : handleBarcode}
        barcodeScannerSettings={{ barcodeTypes: ['ean13','ean8','upc_a','upc_e','code128','code39','qr'] }}/>

      <View style={s.topOverlay}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}><Text style={s.backText}>← Back</Text></TouchableOpacity>
        <Text style={s.topTitle}>Scan Barcode</Text>
        <TouchableOpacity style={s.flashBtn} onPress={() => setFlash(f => !f)}>
          <Text style={{fontSize:18}}>{flash ? '⚡' : '🔦'}</Text>
        </TouchableOpacity>
      </View>

      {!scanned && (
        <View style={s.frameWrap}>
          <View style={s.frame}>
            <View style={[s.corner, s.cornerTL]}/><View style={[s.corner, s.cornerTR]}/>
            <View style={[s.corner, s.cornerBL]}/><View style={[s.corner, s.cornerBR]}/>
            <View style={s.scanLine}/>
          </View>
          <Text style={s.frameHint}>Point at the product barcode</Text>
        </View>
      )}

      <View style={s.bottomOverlay}>
        {looking && <View style={{flexDirection:'row',alignItems:'center',gap:8}}><ActivityIndicator color="#fff" size="small"/><Text style={{color:'rgba(255,255,255,0.8)',fontSize:13}}>Looking up product...</Text></View>}
        {result && !looking && (
          <View style={{gap:6}}>
            <Text style={{color:'rgba(255,255,255,0.7)',fontSize:12}}>{result.found ? '✅ Product found' : '⚠️ Barcode scanned'}</Text>
            <Text style={{color:'#fff',fontSize:16,fontWeight:'700'}}>{result.name}</Text>
            <Text style={{color:'rgba(255,255,255,0.5)',fontSize:11}}>Barcode: {result.barcode}</Text>
            <View style={{flexDirection:'row',gap:10,marginTop:12}}>
              <TouchableOpacity style={s.rescanBtn} onPress={() => { setScanned(false); setResult(null); }}>
                <Text style={{color:'#fff',fontWeight:'600',fontSize:13}}>Rescan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.confirmBtn} onPress={() => { if (onScanned) onScanned(result.name); else navigation.goBack(); }}>
                <Text style={{color:'#fff',fontWeight:'700',fontSize:13}}>Use this product →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {!result && !looking && <Text style={{color:'rgba(255,255,255,0.5)',fontSize:12,textAlign:'center'}}>Barcode will be detected automatically</Text>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#000' },
  center:      { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: 32 },
  permTitle:   { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: 20 },
  permBtn:     { backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  permBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  topOverlay:  { position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 56, paddingBottom: 16, paddingHorizontal: spacing.lg, backgroundColor: 'rgba(0,0,0,0.55)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:     { paddingVertical: 6, paddingHorizontal: 10 },
  backText:    { color: '#fff', fontSize: 14 },
  topTitle:    { fontSize: 16, fontWeight: '700', color: '#fff' },
  flashBtn:    { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  frameWrap:   { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame:       { width: 220, height: 220, position: 'relative' },
  corner:      { position: 'absolute', width: 26, height: 26, borderColor: colors.primary, borderWidth: 3 },
  cornerTL:    { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  cornerTR:    { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  cornerBL:    { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  cornerBR:    { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  scanLine:    { position: 'absolute', top: '50%', left: 0, right: 0, height: 2, backgroundColor: colors.primary, opacity: 0.8 },
  frameHint:   { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 20, textAlign: 'center' },
  bottomOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.65)', padding: spacing.lg, paddingBottom: 40 },
  rescanBtn:   { flex: 1, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  confirmBtn:  { flex: 2, backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
});
