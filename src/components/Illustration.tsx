import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { CATALOG_MAP } from '../data/catalog';
import { colors, radius, spacing } from '../theme';
import type { ComponentType } from '../types';

function Diagram({ type }: { type: ComponentType }) {
  const ink = colors.primary;
  const body = '#24334F';
  const metal = '#94A7C4';

  const lead = (x1: number, y1: number, x2: number, y2: number) => (
    <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={metal} strokeWidth={5} strokeLinecap="round" />
  );

  switch (type) {
    case 'resistor':
      return (
        <G>
          {lead(20, 82, 66, 82)}{lead(174, 82, 220, 82)}
          <Rect x={66} y={56} width={108} height={52} rx={9} fill="#D8B78C" />
          <Rect x={82} y={56} width={9} height={52} fill="#8B5A2B" />
          <Rect x={103} y={56} width={9} height={52} fill="#111827" />
          <Rect x={126} y={56} width={9} height={52} fill="#DC2626" />
          <Rect x={150} y={56} width={9} height={52} fill="#EAB308" />
          <SvgText x={120} y={140} fill={colors.text} fontSize={14} textAnchor="middle">R? · 10kΩ</SvgText>
        </G>
      );
    case 'capacitor':
      return (
        <G>
          {lead(20, 82, 74, 82)}{lead(166, 82, 220, 82)}
          <Ellipse cx={120} cy={82} rx={47} ry={40} fill="#C8A46A" />
          <Path d="M92 70 Q120 50 148 70" stroke="#E9D5A8" strokeWidth={4} fill="none" />
          <SvgText x={120} y={142} fill={colors.text} fontSize={14} textAnchor="middle">C? · 100nF</SvgText>
        </G>
      );
    case 'inductor':
      return (
        <G>
          {lead(20, 90, 50, 90)}{lead(190, 90, 220, 90)}
          <Path
            d="M50 90 C55 45 75 45 80 90 C85 45 105 45 110 90 C115 45 135 45 140 90 C145 45 165 45 170 90 C175 55 185 65 190 90"
            stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round"
          />
          <SvgText x={120} y={142} fill={colors.text} fontSize={14} textAnchor="middle">L? · 10µH</SvgText>
        </G>
      );
    case 'diode':
      return (
        <G>
          {lead(20, 82, 76, 82)}{lead(146, 82, 220, 82)}
          <Polygon points="76,54 76,110 136,82" fill={metal} />
          <Line x1={140} y1={48} x2={140} y2={116} stroke={colors.accent} strokeWidth={8} strokeLinecap="round" />
          <SvgText x={120} y={142} fill={colors.text} fontSize={14} textAnchor="middle">D? · 1N4148</SvgText>
          <SvgText x={150} y={48} fill={colors.accent} fontSize={12} textAnchor="middle">كاثود</SvgText>
        </G>
      );
    case 'led':
      return (
        <G>
          {lead(20, 92, 74, 92)}{lead(150, 92, 220, 92)}
          <Polygon points="74,68 74,116 128,92" fill={colors.success} />
          <Line x1={132} y1={62} x2={132} y2={122} stroke={colors.white} strokeWidth={7} strokeLinecap="round" />
          <Line x1={150} y1={62} x2={168} y2={44} stroke={colors.accent} strokeWidth={4} />
          <Line x1={166} y1={62} x2={184} y2={44} stroke={colors.accent} strokeWidth={4} />
          <Path d="M164 44 L168 44 L168 48" stroke={colors.accent} strokeWidth={3} fill="none" />
          <SvgText x={120} y={148} fill={colors.text} fontSize={14} textAnchor="middle">LED · مؤشر</SvgText>
        </G>
      );
    case 'transistor':
      return (
        <G>
          <Rect x={84} y={30} width={72} height={82} rx={10} fill={body} stroke={metal} strokeWidth={2} />
          {lead(100, 112, 100, 150)}{lead(120, 112, 120, 150)}{lead(140, 112, 140, 150)}
          <SvgText x={100} y={22} fill={colors.muted} fontSize={12} textAnchor="middle">1</SvgText>
          <SvgText x={120} y={22} fill={colors.muted} fontSize={12} textAnchor="middle">2</SvgText>
          <SvgText x={140} y={22} fill={colors.muted} fontSize={12} textAnchor="middle">3</SvgText>
          <SvgText x={120} y={84} fill={colors.text} fontSize={14} textAnchor="middle">Q?</SvgText>
          <SvgText x={120} y={162} fill={colors.muted} fontSize={11} textAnchor="middle">الترتيب B/C/E حسب النوع</SvgText>
        </G>
      );
    case 'mosfet':
      return (
        <G>
          <Rect x={82} y={28} width={76} height={84} rx={8} fill="#334155" stroke={metal} strokeWidth={2} />
          <Rect x={158} y={28} width={14} height={84} rx={4} fill={metal} />
          {lead(100, 112, 100, 150)}{lead(120, 112, 120, 150)}{lead(140, 112, 140, 150)}
          <SvgText x={100} y={22} fill={ink} fontSize={12} textAnchor="middle">G</SvgText>
          <SvgText x={120} y={22} fill={ink} fontSize={12} textAnchor="middle">D</SvgText>
          <SvgText x={140} y={22} fill={ink} fontSize={12} textAnchor="middle">S</SvgText>
          <SvgText x={120} y={82} fill={colors.text} fontSize={13} textAnchor="middle">MOSFET</SvgText>
        </G>
      );
    case 'ic':
    case 'optocoupler':
      return (
        <G>
          <Rect x={58} y={34} width={124} height={92} rx={6} fill="#0F172A" stroke={metal} strokeWidth={2} />
          <Circle cx={72} cy={48} r={5} fill={colors.accent} />
          {[0, 1, 2, 3].map((i) => (
            <G key={i}>
              {lead(42, 52 + i * 22, 58, 52 + i * 22)}
              {lead(182, 52 + i * 22, 198, 52 + i * 22)}
            </G>
          ))}
          <SvgText x={120} y={88} fill={colors.text} fontSize={16} textAnchor="middle">
            {type === 'ic' ? 'U?' : 'PC817'}
          </SvgText>
          <SvgText x={120} y={150} fill={colors.muted} fontSize={12} textAnchor="middle">
            رقم 1 عند النقطة
          </SvgText>
        </G>
      );
    case 'microcontroller':
      return (
        <G>
          <Rect x={56} y={28} width={128} height={104} rx={6} fill="#0F172A" stroke={metal} strokeWidth={2} />
          <Circle cx={70} cy={42} r={5} fill={colors.accent} />
          {[0, 1, 2, 3, 4].map((i) => (
            <G key={`h${i}`}>
              {lead(38, 44 + i * 20, 56, 44 + i * 20)}
              {lead(184, 44 + i * 20, 202, 44 + i * 20)}
              {lead(74 + i * 23, 10, 74 + i * 23, 28)}
              {lead(74 + i * 23, 132, 74 + i * 23, 152)}
            </G>
          ))}
          <SvgText x={120} y={88} fill={colors.text} fontSize={15} textAnchor="middle">MCU</SvgText>
        </G>
      );
    case 'regulator':
      return (
        <G>
          <Rect x={86} y={26} width={62} height={88} rx={4} fill={metal} />
          <Rect x={148} y={26} width={16} height={88} rx={3} fill="#B8C4D4" />
          {lead(98, 114, 98, 150)}{lead(117, 114, 117, 150)}{lead(136, 114, 136, 150)}
          <SvgText x={117} y={20} fill={colors.muted} fontSize={12} textAnchor="middle">IN · GND · OUT</SvgText>
          <SvgText x={117} y={78} fill="#0F172A" fontSize={13} textAnchor="middle">7805</SvgText>
        </G>
      );
    case 'fuse':
      return (
        <G>
          {lead(20, 82, 68, 82)}{lead(172, 82, 220, 82)}
          <Rect x={68} y={60} width={104} height={44} rx={20} fill="#DCE9F5" opacity={0.9} />
          <Rect x={64} y={56} width={14} height={52} rx={3} fill={metal} />
          <Rect x={162} y={56} width={14} height={52} rx={3} fill={metal} />
          <Path d="M82 82 L96 72 L110 92 L124 72 L138 92 L152 82" stroke={colors.danger} strokeWidth={3} fill="none" />
          <SvgText x={120} y={140} fill={colors.text} fontSize={14} textAnchor="middle">F? · 2A</SvgText>
        </G>
      );
    case 'crystal':
      return (
        <G>
          <Rect x={84} y={38} width={72} height={76} rx={12} fill={metal} />
          {lead(102, 114, 102, 150)}{lead(138, 114, 138, 150)}
          <SvgText x={120} y={85} fill="#0F172A" fontSize={15} textAnchor="middle">16MHz</SvgText>
          <SvgText x={120} y={150} fill={colors.muted} fontSize={11} textAnchor="middle">Y1 · بلورة</SvgText>
        </G>
      );
    case 'connector':
      return (
        <G>
          <Rect x={52} y={56} width={136} height={54} rx={6} fill={body} stroke={metal} strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <G key={i}>
              <Rect x={62 + i * 21} y={68} width={12} height={28} rx={2} fill={colors.accent} />
              <Line x1={68 + i * 21} y1={110} x2={68 + i * 21} y2={146} stroke={metal} strokeWidth={4} />
            </G>
          ))}
          <SvgText x={120} y={24} fill={colors.muted} fontSize={13} textAnchor="middle">J1 · موصل</SvgText>
        </G>
      );
    case 'relay':
      return (
        <G>
          <Rect x={62} y={24} width={116} height={104} rx={8} fill={body} stroke={metal} strokeWidth={2} />
          <Rect x={78} y={40} width={52} height={72} rx={6} fill="#0F172A" stroke={ink} strokeWidth={2} />
          <Path d="M84 56 C96 44 108 44 120 56 C108 68 96 68 84 80 C96 92 108 92 120 104" stroke={ink} strokeWidth={3} fill="none" />
          <Line x1={140} y1={48} x2={166} y2={48} stroke={colors.accent} strokeWidth={4} />
          <Line x1={140} y1={86} x2={166} y2={86} stroke={colors.accent} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => (
            <Line key={i} x1={82 + i * 28} y1={128} x2={82 + i * 28} y2={152} stroke={metal} strokeWidth={4} />
          ))}
        </G>
      );
    case 'transformer':
      return (
        <G>
          <Rect x={62} y={30} width={116} height={100} rx={6} fill="#0F172A" stroke={metal} strokeWidth={2} />
          <Path d="M80 46 C94 36 94 60 80 50 C94 40 94 64 80 54" stroke={ink} strokeWidth={4} fill="none" />
          <Path d="M80 78 C94 68 94 92 80 82 C94 72 94 96 80 86" stroke={ink} strokeWidth={4} fill="none" />
          <Line x1={112} y1={40} x2={112} y2={120} stroke={metal} strokeWidth={6} />
          <Path d="M152 46 C138 36 138 60 152 50 C138 40 138 64 152 54" stroke={colors.accent} strokeWidth={4} fill="none" />
          <Path d="M152 78 C138 68 138 92 152 82 C138 72 138 96 152 86" stroke={colors.accent} strokeWidth={4} fill="none" />
          <SvgText x={120} y={150} fill={colors.muted} fontSize={12} textAnchor="middle">T1 · 220V/12V</SvgText>
        </G>
      );
    case 'varistor':
      return (
        <G>
          {lead(20, 82, 72, 82)}{lead(168, 82, 220, 82)}
          <Circle cx={120} cy={82} r={48} fill="#2C3E50" stroke={colors.warning} strokeWidth={3} />
          <SvgText x={120} y={88} fill={colors.text} fontSize={15} textAnchor="middle">MOV</SvgText>
          <SvgText x={120} y={150} fill={colors.muted} fontSize={11} textAnchor="middle">RV1 · 14D471K</SvgText>
        </G>
      );
    case 'potentiometer':
      return (
        <G>
          <Circle cx={120} cy={70} r={42} fill={body} stroke={metal} strokeWidth={2} />
          <Line x1={120} y1={70} x2={150} y2={44} stroke={colors.accent} strokeWidth={4} />
          <Polygon points="150,44 138,46 146,56" fill={colors.accent} />
          {lead(94, 112, 94, 150)}{lead(120, 112, 120, 150)}{lead(146, 112, 146, 150)}
          <SvgText x={120} y={18} fill={colors.muted} fontSize={12} textAnchor="middle">VR1 · 10kΩ</SvgText>
        </G>
      );
    case 'sensor':
      return (
        <G>
          <Rect x={82} y={34} width={76} height={80} rx={8} fill={body} stroke={metal} strokeWidth={2} />
          <Circle cx={120} cy={70} r={16} fill={ink} opacity={0.8} />
          {lead(98, 114, 98, 150)}{lead(120, 114, 120, 150)}{lead(142, 114, 142, 150)}
          <SvgText x={98} y={162} fill={colors.muted} fontSize={10} textAnchor="middle">VCC</SvgText>
          <SvgText x={120} y={162} fill={colors.muted} fontSize={10} textAnchor="middle">OUT</SvgText>
          <SvgText x={142} y={162} fill={colors.muted} fontSize={10} textAnchor="middle">GND</SvgText>
        </G>
      );
    default:
      return (
        <G>
          <Rect x={68} y={42} width={104} height={84} rx={8} fill={body} stroke={metal} strokeWidth={2} />
          {[0, 1, 2, 3].map((i) => (
            <Line key={i} x1={84 + i * 24} y1={126} x2={84 + i * 24} y2={152} stroke={metal} strokeWidth={4} />
          ))}
          <SvgText x={120} y={94} fill={colors.text} fontSize={26} textAnchor="middle">؟</SvgText>
        </G>
      );
  }
}

export function ComponentIllustration({
  type,
  compact = false,
}: {
  type: ComponentType;
  compact?: boolean;
}) {
  const entry = CATALOG_MAP[type] ?? CATALOG_MAP.other;
  const height = compact ? 130 : 190;
  return (
    <View style={styles.wrap}>
      <View style={styles.canvas}>
        <Svg width="100%" height={height} viewBox="0 0 240 164" accessible accessibilityLabel={`رسم توضيحي لـ ${entry.name}`}>
          <Diagram type={type} />
        </Svg>
      </View>
      <View style={styles.caption}>
        <Text style={styles.name}>{entry.name} — {entry.en}</Text>
        <Text style={styles.marking}>مثال على الرقم: {entry.marking}</Text>
        {!compact ? <Text style={styles.shape}>{entry.shape}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  canvas: { alignItems: 'center', justifyContent: 'center', paddingTop: spacing.sm },
  caption: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  name: { color: colors.text, fontWeight: '800', fontSize: 14, textAlign: 'right', writingDirection: 'rtl' },
  marking: { color: colors.primary, fontSize: 12, marginTop: 3, textAlign: 'right', writingDirection: 'rtl' },
  shape: { color: colors.muted, fontSize: 12, marginTop: 5, lineHeight: 18, textAlign: 'right', writingDirection: 'rtl' },
});
