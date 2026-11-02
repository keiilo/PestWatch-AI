import { ViewStyle } from 'react-native';

// Sa malalaking screen (tablet), hanggang dito lang ang lapad ng laman.
export const MAX_CONTENT_WIDTH = 560;

export const centered: ViewStyle = {
  width: '100%',
  maxWidth: MAX_CONTENT_WIDTH,
  alignSelf: 'center',
};