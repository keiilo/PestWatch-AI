import { Ionicons } from '@expo/vector-icons';
import React, { useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { appAlert } from '@/components/AppDialog';
import { SeverityBadge } from '@/components/SeverityBadge';
import { IS_MOCK_AI } from '@/constants';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatDate, formatTime, pestLabel } from '@/labels';
import { confirmedPestName } from '@/status';
import { colors, makeStyles, radius, useColors } from '@/theme';
import { Scan } from '@/types';

type Props = {
  scan: Scan;
  onOpen: () => void;
  // archive kapag aktibo ang scan, unarchive kapag naka-archive
  onToggleArchive: () => void;
  onDelete: () => void;
};

const ACTION_WIDTH = 84;

// Isang scan sa Scan History.
// - Pindot: buksan ang scan
// - Swipe pa-kaliwa: Archive (o Unarchive) at Delete
// - Long-press: parehong mga action sa isang menu (mas madali para sa hindi sanay mag-swipe)
export function ScanHistoryRow({ scan, onOpen, onToggleArchive, onDelete }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();
  const swipeRef = useRef<SwipeableMethods>(null);

  const top = [...(scan.detections ?? [])].sort((a, b) => b.confidence - a.confidence)[0];
  const pct = top ? Math.round(top.confidence * 100) : 0;
  // Walang nakumpirma (wala o mababa sa 60%) = "Not recognized", pareho sa Home
  const pest = confirmedPestName(scan);
  const title = pest ? pestLabel(pest) : t('status.notRecognized');
  const archiveLabel = scan.archived ? t('hist.unarchive') : t('hist.archive');

  function run(action: () => void) {
    swipeRef.current?.close();
    action();
  }

  function showMenu() {
    appAlert(title, t('hist.actionsTitle'), [
      { text: archiveLabel, onPress: () => run(onToggleArchive) },
      { text: t('hist.delete'), style: 'destructive', onPress: () => run(onDelete) },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }

  function renderActions() {
    return (
      <View style={styles.actions}>
        <Pressable
          style={[styles.action, styles.archive]}
          onPress={() => run(onToggleArchive)}
          accessibilityRole="button"
          accessibilityLabel={archiveLabel}
        >
          <Ionicons name={scan.archived ? 'arrow-undo-outline' : 'archive-outline'} size={22} color={colors.white} />
          <Text style={styles.actionText} numberOfLines={1}>
            {archiveLabel}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.action, styles.delete]}
          onPress={() => run(onDelete)}
          accessibilityRole="button"
          accessibilityLabel={t('hist.delete')}
        >
          <Ionicons name="trash-outline" size={22} color={colors.white} />
          <Text style={styles.actionText} numberOfLines={1}>
            {t('hist.delete')}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={renderActions}
      containerStyle={styles.swipe}
    >
      <Pressable
        style={styles.row}
        onPress={onOpen}
        onLongPress={showMenu}
        delayLongPress={350}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${formatDate(scan.scanned_at)}`}
        accessibilityHint={t('rec.viewDetails')}
        // Para sa screen reader (TalkBack/VoiceOver), dahil hindi ito makakapag-swipe
        accessibilityActions={[
          { name: 'toggleArchive', label: archiveLabel },
          { name: 'delete', label: t('hist.delete') },
        ]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'toggleArchive') {
            onToggleArchive();
          } else if (e.nativeEvent.actionName === 'delete') {
            onDelete();
          }
        }}
      >
        <Image source={{ uri: scan.image_url }} style={styles.thumb} />
        <View style={styles.rowBody}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowMeta}>
            {formatDate(scan.scanned_at)} · {formatTime(scan.scanned_at)}
          </Text>
          {top ? (
            <Text style={styles.rowMeta}>{IS_MOCK_AI ? t('hist.confMock', { pct }) : t('hist.conf', { pct })}</Text>
          ) : null}
          <SeverityBadge severity={scan.severity} suffix={IS_MOCK_AI ? t('hist.mockSev') : ''} />
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  swipe: { borderRadius: radius.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
  },
  thumb: { width: 68, height: 68, borderRadius: radius.sm, backgroundColor: colors.field },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', marginLeft: 8, gap: 6 },
  action: {
    width: ACTION_WIDTH,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  archive: { backgroundColor: colors.textMuted },
  delete: { backgroundColor: colors.dangerText },
  actionText: { color: colors.white, fontSize: 12, fontWeight: '700' },
}));
