import React from 'react';
import Svg, {
  Circle,
  Line,
  Path,
  Polyline,
  Polygon,
  Rect,
} from 'react-native-svg';
import { colors } from '../theme';

export type IconName =
  | 'home'
  | 'grid'
  | 'info'
  | 'user'
  | 'search'
  | 'share'
  | 'back'
  | 'plus'
  | 'chevron-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'camera'
  | 'image'
  | 'pdf'
  | 'upload'
  | 'video'
  | 'close'
  | 'check'
  | 'trash'
  | 'help';

type Props = { name: IconName; size?: number; color?: string; stroke?: number };

// Simple outline icons drawn with SVG (24x24 grid).
export default function Icon({
  name,
  size = 24,
  color = colors.text,
  stroke = 2,
}: Props) {
  const p = {
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  let body: React.ReactNode = null;

  switch (name) {
    case 'home':
      body = (
        <>
          <Path {...p} d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline {...p} points="9 22 9 12 15 12 15 22" />
        </>
      );
      break;
    case 'grid':
      body = (
        <>
          <Rect {...p} x="3" y="3" width="7" height="7" />
          <Rect {...p} x="14" y="3" width="7" height="7" />
          <Rect {...p} x="14" y="14" width="7" height="7" />
          <Rect {...p} x="3" y="14" width="7" height="7" />
        </>
      );
      break;
    case 'info':
      body = (
        <>
          <Circle {...p} cx="12" cy="12" r="10" />
          <Line {...p} x1="12" y1="16" x2="12" y2="12" />
          <Line {...p} x1="12" y1="8" x2="12.01" y2="8" />
        </>
      );
      break;
    case 'help':
      body = (
        <>
          <Circle {...p} cx="12" cy="12" r="10" />
          <Path {...p} d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
          <Line {...p} x1="12" y1="17" x2="12.01" y2="17" />
        </>
      );
      break;
    case 'user':
      body = (
        <>
          <Path {...p} d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle {...p} cx="12" cy="7" r="4" />
        </>
      );
      break;
    case 'search':
      body = (
        <>
          <Circle {...p} cx="11" cy="11" r="8" />
          <Line {...p} x1="21" y1="21" x2="16.65" y2="16.65" />
        </>
      );
      break;
    case 'share':
      body = (
        <>
          <Circle {...p} cx="18" cy="5" r="3" />
          <Circle {...p} cx="6" cy="12" r="3" />
          <Circle {...p} cx="18" cy="19" r="3" />
          <Line {...p} x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <Line {...p} x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </>
      );
      break;
    case 'back':
      body = (
        <>
          <Line {...p} x1="19" y1="12" x2="5" y2="12" />
          <Polyline {...p} points="12 19 5 12 12 5" />
        </>
      );
      break;
    case 'plus':
      body = (
        <>
          <Line {...p} x1="12" y1="5" x2="12" y2="19" />
          <Line {...p} x1="5" y1="12" x2="19" y2="12" />
        </>
      );
      break;
    case 'chevron-right':
      body = <Polyline {...p} points="9 18 15 12 9 6" />;
      break;
    case 'chevron-down':
      body = <Polyline {...p} points="6 9 12 15 18 9" />;
      break;
    case 'chevron-up':
      body = <Polyline {...p} points="18 15 12 9 6 15" />;
      break;
    case 'camera':
      body = (
        <>
          <Path
            {...p}
            d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
          />
          <Circle {...p} cx="12" cy="13" r="4" />
        </>
      );
      break;
    case 'image':
      body = (
        <>
          <Rect {...p} x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <Circle {...p} cx="8.5" cy="8.5" r="1.5" />
          <Polyline {...p} points="21 15 16 10 5 21" />
        </>
      );
      break;
    case 'pdf':
      body = (
        <>
          <Path
            {...p}
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
          />
          <Polyline {...p} points="14 2 14 8 20 8" />
          <Line {...p} x1="16" y1="13" x2="8" y2="13" />
          <Line {...p} x1="16" y1="17" x2="8" y2="17" />
        </>
      );
      break;
    case 'upload':
      body = (
        <>
          <Polyline {...p} points="16 16 12 12 8 16" />
          <Line {...p} x1="12" y1="12" x2="12" y2="21" />
          <Path {...p} d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
        </>
      );
      break;
    case 'video':
      body = (
        <>
          <Polygon {...p} points="23 7 16 12 23 17 23 7" />
          <Rect {...p} x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </>
      );
      break;
    case 'close':
      body = (
        <>
          <Line {...p} x1="18" y1="6" x2="6" y2="18" />
          <Line {...p} x1="6" y1="6" x2="18" y2="18" />
        </>
      );
      break;
    case 'check':
      body = <Polyline {...p} points="20 6 9 17 4 12" />;
      break;
    case 'trash':
      body = (
        <>
          <Polyline {...p} points="3 6 5 6 21 6" />
          <Path {...p} d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <Path {...p} d="M10 11v6M14 11v6" />
          <Path {...p} d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </>
      );
      break;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}
