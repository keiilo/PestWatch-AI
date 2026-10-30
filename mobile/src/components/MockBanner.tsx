import React from 'react';

import { Callout } from '@/components/Callout';
import { IS_MOCK_AI } from '@/constants';

export function MockBanner() {
  if (!IS_MOCK_AI) {
    return null;
  }

  return (
    <Callout
      tone="accent"
      icon="information-circle-outline"
      title="Mock data · Not AI validated"
      text="Pest names, confidence and severity are example values, not confirmed findings."
    />
  );
}