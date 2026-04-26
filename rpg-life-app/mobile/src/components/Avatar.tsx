import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect, Defs, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '../lib/theme';

interface Props { tier: 1 | 2 | 3 | 4 | 5; size?: number }

/**
 * Composable avatar — additive layers per tier.
 * Tier 1: base figure
 * Tier 2: + cape
 * Tier 3: + glow aura
 * Tier 4: + crown
 * Tier 5: + wings
 */
export function Avatar({ tier, size = 96 }: Props) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="aura" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.6" />
            <Stop offset="100%" stopColor={colors.accent} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {tier >= 3 && <Circle cx="50" cy="50" r="48" fill="url(#aura)" />}
        {tier >= 5 && (
          <>
            <Path d="M20 50 Q5 40 10 65 Q25 60 28 55 Z" fill={colors.accent} opacity={0.85} />
            <Path d="M80 50 Q95 40 90 65 Q75 60 72 55 Z" fill={colors.accent} opacity={0.85} />
          </>
        )}
        {tier >= 2 && <Path d="M30 45 L70 45 L75 90 L25 90 Z" fill={colors.stat.SOCIAL} opacity={0.9} />}

        {/* Body */}
        <Rect x="35" y="50" width="30" height="35" rx="6" fill={colors.cardElev} />
        {/* Head */}
        <Circle cx="50" cy="38" r="14" fill={colors.text} />

        {tier >= 4 && (
          <Path d="M37 24 L43 32 L50 22 L57 32 L63 24 L60 36 L40 36 Z" fill={colors.xp} />
        )}
      </Svg>
    </View>
  );
}
