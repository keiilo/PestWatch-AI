import React from 'react';

import { Callout } from '@/components/Callout';
import { IS_MOCK_AI } from '@/constants';
import { translate } from '@/i18n/LanguageContext';

export function MockBanner() {
  if (!IS_MOCK_AI) {
    return null;
  }

  return (
    <Callout
      tone="accent"
      icon="information-circle-outline"
      title={translate('mock.badge')}
      text={translate('mock.body')}
    />
  );
}