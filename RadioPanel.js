import React from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const touchSize = Platform.OS === 'android' ? 48 : 44;

export const RadioPanel = React.memo(function RadioPanel({
  stationsMap,
  stationId,
  stations,
  playing,
  loading,
  refreshing,
  onSelectStation,
  onTogglePlay,
  onRefresh,
  t,
}) {
  const info = stationsMap[stationId];
  const count = info?.listeners;
  const stale = info?.listenerState === 'stale';
  const title = info?.title || info?.server_name || (playing ? t('radio.streaming') : t('radio.tapPlay'));
  const active = playing || info?.online === true;
  const status = loading ? t('radio.connecting') : playing ? t('radio.playing') :
    info?.online === true ? t('radio.live') :
    info?.online === false ? t('radio.offline') : t('radio.ready');

  return (
    <LinearGradient colors={['#152b3e', '#111b2b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.panel}>
      <View style={styles.topRow}>
        <View style={styles.station}>
          <View style={styles.stationIcon}>
            <Ionicons name="radio-outline" color="#7dd3fc" size={20} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.stationName} numberOfLines={1}>{stationId.replace('RADIO', 'Radio ')}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.dot, { backgroundColor: active ? '#4ade80' : '#9aabbe' }]} />
              <Text style={styles.statusText} numberOfLines={1}>{status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.audience}>
          <View style={styles.countRow}>
            <Ionicons name="headset-outline" size={15} color="#a5dff9" />
            <Text style={styles.count}>{count ?? '—'}</Text>
          </View>
          <Text style={styles.audienceLabel} numberOfLines={2}>
            {stale ? t('radio.lastListeners') : count == null ? t('radio.countUnavailable') : t('radio.listeners')}
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.refresh, pressed && styles.pressed]}
          onPress={onRefresh}
          disabled={refreshing}
          accessibilityRole="button"
          accessibilityLabel={t('radio.refresh')}
          accessibilityState={{ busy: refreshing, disabled: refreshing }}
        >
          {refreshing ? <ActivityIndicator size="small" color="#a5dff9" /> : (
            <Ionicons name="refresh" color="#a5dff9" size={19} />
          )}
        </Pressable>
      </View>

      <View style={styles.player}>
        <Pressable
          style={({ pressed }) => [styles.play, playing && styles.stop, pressed && styles.pressed]}
          onPress={onTogglePlay}
          accessibilityRole="button"
          accessibilityLabel={t(loading ? 'common.cancel' : playing ? 'radio.stop' : 'radio.play')}
          accessibilityState={{ busy: loading }}
        >
          {loading ? <ActivityIndicator size="small" color="#082438" /> : (
            <Ionicons name={playing ? 'stop' : 'play'} color="#082438" size={23} />
          )}
        </Pressable>
        <View style={styles.copy}>
          {info?.title ? <Text style={styles.trackLabel}>{t('radio.nowPlaying')}</Text> : null}
          <Text style={styles.track} numberOfLines={2}>{title}</Text>
        </View>
      </View>

      {stations.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stations}>
          {stations.map((id) => {
            const selected = id === stationId;
            const row = stationsMap[id];
            const stationCount = row?.listenerState === 'live' ? row.listeners : null;
            return (
              <Pressable
                key={id}
                style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
                onPress={() => onSelectStation(id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${id.replace('RADIO', 'Radio ')}${stationCount == null ? '' : ` · ${stationCount} ${t('radio.listeners')}`}`}
              >
                <Text style={[styles.chipName, selected && styles.chipNameSelected]}>{id.replace('RADIO', 'R')}</Text>
                {stationCount != null ? <Text style={styles.chipCount}>{stationCount}</Text> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </LinearGradient>
  );
});

const styles = StyleSheet.create({
  panel: {
    marginHorizontal: 14, marginTop: 8, marginBottom: 12, padding: 12,
    borderRadius: 20, borderWidth: 1, borderColor: '#2c455a', gap: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  station: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 9 },
  stationIcon: { width: 39, height: 39, borderRadius: 12, backgroundColor: '#23405a', alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
  stationName: { color: '#f1f5f9', fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { color: '#bfcede', fontSize: 11, fontWeight: '600', flexShrink: 1 },
  audience: { flexShrink: 1, maxWidth: '36%', alignItems: 'flex-end' },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { color: '#f4faff', fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  audienceLabel: { color: '#bfcede', fontSize: 11, textAlign: 'right' },
  refresh: { width: touchSize, height: touchSize, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  player: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 14, backgroundColor: '#0d1725' },
  play: { width: touchSize, height: touchSize, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#7dd3fc' },
  stop: { backgroundColor: '#a7d7ec' },
  trackLabel: { color: '#a7b8cd', fontSize: 11, fontWeight: '600', marginBottom: 3 },
  track: { color: '#edf6ff', fontSize: 15, fontWeight: '700' },
  stations: { alignItems: 'center', gap: 6 },
  chip: {
    minHeight: touchSize, minWidth: touchSize, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderRadius: 12,
    borderWidth: 1, borderColor: '#33465b', backgroundColor: '#172538',
  },
  chipSelected: { backgroundColor: '#21465e', borderColor: '#72c9ee' },
  chipName: { color: '#bdcddd', fontSize: 13, fontWeight: '700' },
  chipNameSelected: { color: '#dbf3ff' },
  chipCount: { color: '#a5dff9', fontSize: 11, fontVariant: ['tabular-nums'] },
  pressed: { opacity: 0.68 },
});
