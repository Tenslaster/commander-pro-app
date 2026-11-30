import React from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MIN_TOUCH = Platform.OS === 'android' ? 48 : 44;

export const RadioPanel = React.memo(function RadioPanel({
  stationsMap, stationId, stations, playing, loading, refreshing, colors,
  onSelectStation, onTogglePlay, onRefresh, t: tr,
}) {
  const info = stationsMap[stationId] || {};
  const listeners = info.listeners ?? null;
  const title = info.title || info.server_name;
  const sourceOnline = info.online === true;
  const color = colors[stationId] || '#22d3ee';
  const statusLine = loading ? tr('radio.connecting') : playing ? tr('radio.playing') :
    sourceOnline ? tr('radio.live') : info.online === false ? tr('radio.offline') : tr('radio.ready');

  return (
    <View
      style={styles.radioPlayer}
    >
      <View style={styles.radioPlayerHead}>
        <View style={styles.radioPlayerTitleRow}>
          <Ionicons name="radio" size={16} color={color} />
          <Text style={styles.radioPlayerTitle}>{tr('radio.listen')}</Text>
          {playing ? (
            <View style={styles.radioLiveDotWrap}>
              <View style={styles.radioLiveDot} />
              <Text style={styles.radioLiveDotText}>LIVE</Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.radioListenersPill}
          onPress={onRefresh}
          disabled={refreshing}
          accessibilityRole="button"
          accessibilityLabel={`${listeners ?? '—'} ${tr('radio.listeners')} · ${tr('radio.refresh')}`}
          accessibilityState={{ busy: refreshing }}
          accessibilityHint={info.listenerState === 'stale' ? tr('radio.lastListeners') : undefined}
          hitSlop={8}
        >
          {refreshing ? <ActivityIndicator size="small" color="#a5b4fc" /> : <Ionicons name="headset" size={13} color="#a5b4fc" />}
          <Text style={styles.radioListenersText}>
            {listeners == null ? '—' : listeners} {tr('radio.listeners')}
          </Text>
          {info.listenerState === 'stale' ? <Ionicons name="time-outline" size={12} color="#c7d2fe" /> : null}
        </TouchableOpacity>
      </View>

      {stations.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.radioStationChips}
          keyboardShouldPersistTaps="handled"
        >
          {stations.map((st) => {
            const stInfo = (stationsMap[st]) || {};
            const n = stInfo.listenerState === 'live' ? stInfo.listeners : null;
            const active = st === stationId;
            const stColor = colors[st] || '#22d3ee';
            return (
              <TouchableOpacity
                key={st}
                onPress={() => onSelectStation?.(st)}
                style={[
                  styles.radioStationChip,
                  active && {
                    backgroundColor: `${stColor}33`,
                    borderColor: stColor,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[
                    styles.radioStationChipText,
                    active && { color: stColor },
                  ]}
                >
                  {String(st).replace('RADIO', 'R')}
                </Text>
                {n != null ? (
                  <Text style={styles.radioStationChipMeta}>{n}</Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.radioPlayerBody}>
        <TouchableOpacity
          style={[
            styles.radioPlayBtn,
            {
              width: MIN_TOUCH,
              height: MIN_TOUCH,
              borderRadius: MIN_TOUCH / 2,
              backgroundColor: playing
                ? '#ef4444'
                : loading
                  ? '#64748b'
                  : color,
            },
          ]}
          onPress={() => onTogglePlay?.()}
          accessibilityRole="button"
          accessibilityState={{ busy: !!loading, selected: !!playing }}
          accessibilityLabel={
            tr(loading ? 'common.cancel' : playing ? 'radio.stop' : 'radio.play')
          }
          hitSlop={8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons
              name={playing ? 'stop' : 'play'}
              size={22}
              color="#fff"
              style={!playing ? { marginLeft: 2 } : undefined}
            />
          )}
        </TouchableOpacity>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.radioNowStation} numberOfLines={1}>
            {stationId?.replace('RADIO', 'Radio ') || '—'}
            {` · ${statusLine}`}
            {listeners != null ? ` · 🎧 ${listeners}` : ''}
          </Text>
          <Text style={styles.radioNowPlayingLabel} numberOfLines={1}>
            {tr('radio.nowPlaying')}
          </Text>
          <Text
            style={[
              styles.radioNowTitle,
              !title && styles.radioNowTitleMuted,
            ]}
            numberOfLines={3}
            ellipsizeMode="tail"
          >
            {title ||
              (playing
                ? tr('radio.streaming')
                : sourceOnline
                  ? tr('radio.live')
                  : tr('radio.tapPlay'))}
          </Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  radioPlayer: {
    marginHorizontal: 0,
    marginTop: 10,
    marginBottom: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.28)',
    backgroundColor: 'rgba(8, 47, 73, 0.55)',
    gap: 10,
  },
  radioPlayerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  radioPlayerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  radioPlayerTitle: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  radioLiveDotWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(239,68,68,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.45)',
  },
  radioLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#f87171',
  },
  radioLiveDotText: {
    color: '#fecaca',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  radioListenersPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(99,102,241,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.35)',
  },
  radioListenersText: {
    color: '#c7d2fe',
    fontSize: 11,
    fontWeight: '700',
  },
  radioStationChips: {
    gap: 8,
    paddingVertical: 2,
    alignItems: 'center',
  },
  radioStationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: 'rgba(15,23,42,0.65)',
  },
  radioStationChipText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '800',
  },
  radioStationChipMeta: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  radioPlayerBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioPlayBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioNowStation: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  radioNowPlayingLabel: {
    color: '#67e8f9',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 3,
  },
  radioNowTitle: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
    lineHeight: 18,
    flexShrink: 1,
  },
  radioNowTitleMuted: {
    color: '#94a3b8',
    fontWeight: '600',
  },
});
