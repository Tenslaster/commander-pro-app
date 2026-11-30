import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const NAV_HEIGHT = 64;

function Tab({ item, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
      accessibilityValue={item.badge > 0 ? { text: String(item.badge) } : undefined}
    >
      <View style={[styles.iconWell, selected && styles.activeIconWell]}>
        <Ionicons
          name={selected ? item.activeIcon || item.icon : item.icon}
          color={selected ? '#b8e7fc' : '#a3b3c7'}
          size={21}
        />
        {item.badge > 0 ? (
          <View style={styles.badge}><Text style={styles.badgeText}>{item.badge > 99 ? '99+' : item.badge}</Text></View>
        ) : null}
      </View>
      <Text style={[styles.label, selected && styles.activeLabel]} numberOfLines={1}>{item.label}</Text>
    </Pressable>
  );
}

export function AppNavigation({ entries, activeId, t }) {
  const insets = useSafeAreaInsets();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = entries.length > 5 ? entries.slice(0, 4) : entries;
  const overflow = entries.slice(primary.length);
  const moreLabel = t('nav.more');
  const close = () => setMoreOpen(false);
  const select = (entry) => {
    close();
    entry.onPress();
  };

  if (entries.length === 0) return null;

  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.tabs}>
        {primary.map((entry) => (
          <Tab key={entry.id} item={entry} selected={activeId === entry.id} onPress={() => select(entry)} />
        ))}
        {overflow.length ? (
          <Tab
            item={{ label: moreLabel, icon: 'ellipsis-horizontal' }}
            selected={overflow.some((entry) => activeId === entry.id)}
            onPress={() => setMoreOpen(true)}
          />
        ) : null}
      </View>
      {overflow.length ? (
        <Modal transparent visible={moreOpen} animationType="slide" onRequestClose={close}>
          <View style={styles.modal}>
            <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
            <View
              style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
              accessibilityViewIsModal
            >
              <View style={styles.sheetHead}>
                <Text style={styles.sheetTitle} accessibilityRole="header">{moreLabel}</Text>
                <Pressable
                  style={({ pressed }) => [styles.close, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('nav.close')}
                  onPress={close}
                >
                  <Ionicons name="close" color="#dae5f2" size={23} />
                </Pressable>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetList}>
                {overflow.map((entry) => {
                  const selected = entry.id === activeId;
                  return (
                    <Pressable
                      key={entry.id}
                      style={({ pressed }) => [styles.link, selected && styles.linkSelected, pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => select(entry)}
                    >
                      <View style={styles.linkIcon}>
                        <Ionicons name={entry.icon} size={21} color="#aadef6" />
                      </View>
                      <Text style={styles.linkText}>{entry.label}</Text>
                      <Ionicons name={selected ? 'checkmark' : 'chevron-forward'} size={18} color="#aadef6" />
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#0e1725', borderTopWidth: 1, borderTopColor: '#26364b' },
  tabs: { minHeight: NAV_HEIGHT, flexDirection: 'row', gap: 3, paddingHorizontal: 9 },
  item: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3, paddingVertical: 5, gap: 3 },
  pressed: { opacity: 0.68 },
  iconWell: { width: 46, height: 28, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  activeIconWell: { backgroundColor: '#21455e' },
  label: { fontSize: 11, fontWeight: '600', color: '#a3b3c7' },
  activeLabel: { color: '#c5eafd', fontWeight: '800' },
  badge: { position: 'absolute', top: -4, right: -3, minWidth: 16, height: 17, borderRadius: 9, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fba4ae', borderWidth: 1, borderColor: '#0e1725' },
  badgeText: { color: '#301319', fontSize: 9, fontWeight: '900' },
  modal: { flex: 1, backgroundColor: 'rgba(3,8,16,0.72)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '80%', backgroundColor: '#111b2b', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: '#31465f', paddingHorizontal: 18, paddingTop: 12 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sheetTitle: { color: '#f1f6fc', fontSize: 23, fontWeight: '800', letterSpacing: -0.4 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#1a293d' },
  sheetList: { gap: 7, paddingBottom: 4 },
  link: { minHeight: 53, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 13, backgroundColor: '#172538' },
  linkSelected: { backgroundColor: '#203e55' },
  linkIcon: { width: 28, alignItems: 'center' },
  linkText: { flex: 1, color: '#edf5ff', fontSize: 15, fontWeight: '700' },
});
