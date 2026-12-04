import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

// Light-blue dress silhouette shown when a design has no photo yet.
export default function DressPlaceholder({
  size = 90,
  color = colors.placeholder,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size * 1.4} viewBox="0 0 60 84">
      <Path
        fill={color}
        d="M20 2 L26 2 Q30 12 34 2 L40 2 L44 14 L40 30 L50 80 Q30 86 10 80 L20 30 L16 14 Z"
      />
    </Svg>
  );
}
