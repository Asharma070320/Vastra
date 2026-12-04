import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { linePoints, pieSlices } from '../reports/chartMath';
import { colors } from '../theme';
import BarList from './BarList';
import type { BarItem } from './BarList';
import Chip from './Chip';

type Mode = 'bars' | 'pie' | 'line';

type Props = {
  bars: readonly BarItem[];
  format: (value: number) => string;
  /** Values run in time order, so a line makes sense. */
  timeline?: boolean;
};

const PALETTE = [
  colors.primary,
  colors.accent,
  colors.warning,
  colors.error,
  colors.muted,
  '#5b8def',
  '#9b6bd6',
  '#e08a3c',
];
const SIZE = 150;

/** Bars, with a switch to a pie (categories) or a line (over time). */
export default function SectionChart({ bars, format, timeline }: Props) {
  const alt: Mode = timeline ? 'line' : 'pie';
  const [mode, setMode] = useState<Mode>('bars');
  const canSwitch = bars.length >= 2;
  const values = bars.map(b => b.value);

  return (
    <View>
      {canSwitch ? (
        <View style={styles.switch}>
          <Chip
            label="Bars"
            on={mode === 'bars'}
            onPress={() => setMode('bars')}
          />
          <Chip
            label={timeline ? 'Line' : 'Pie'}
            on={mode === alt}
            onPress={() => setMode(alt)}
          />
        </View>
      ) : null}

      {mode === 'bars' || !canSwitch ? (
        <BarList bars={bars} format={format} />
      ) : mode === 'pie' ? (
        <View>
          <View style={styles.center}>
            <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
              {pieSlices(values, SIZE / 2).map(slice => (
                <Path
                  key={slice.index}
                  d={slice.path}
                  fill={PALETTE[slice.index % PALETTE.length]}
                />
              ))}
            </Svg>
          </View>
          {bars.map((bar, i) => (
            <View key={bar.label} style={styles.legend}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: PALETTE[i % PALETTE.length] },
                ]}
              />
              <Text style={styles.legendLabel} numberOfLines={1}>
                {bar.label}
              </Text>
              <Text style={styles.legendValue}>{format(bar.value)}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View>
          <Svg
            width="100%"
            height={140}
            viewBox="0 0 300 140"
            preserveAspectRatio="none"
          >
            <Polyline
              points={linePoints(values, 300, 140)
                .map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                .join(' ')}
              fill="none"
              stroke={colors.primary}
              strokeWidth={3}
            />
            {linePoints(values, 300, 140).map((p, i) => (
              <Circle key={i} cx={p.x} cy={p.y} r={4} fill={colors.primary} />
            ))}
          </Svg>
          <View style={styles.legend}>
            <Text style={styles.legendLabel}>
              {bars[0].label} to {bars[bars.length - 1].label}
            </Text>
            <Text style={styles.legendValue}>
              Peak {format(Math.max(...values))}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  switch: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  center: { alignItems: 'center', marginBottom: 14 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 14, color: colors.text },
  legendValue: { fontSize: 14, fontWeight: '700', color: colors.text },
});
