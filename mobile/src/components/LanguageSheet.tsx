import React from 'react';

import { ChoiceSheet } from '@/components/ChoiceSheet';
import { useLanguage } from '@/i18n/LanguageContext';
import { Language, LANGUAGES } from '@/i18n/translations';

// Pagpili ng wika (parehong disenyo ng Appearance at ng ibang dialog)
export function LanguageSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <ChoiceSheet
      visible={visible}
      title={t('language.title')}
      hint={t('language.hint')}
      choices={LANGUAGES.map((l) => ({
        value: l.code,
        label: l.name,
        sub: l.name !== l.english ? l.english : undefined,
      }))}
      selected={language}
      onSelect={(code) => setLanguage(code as Language)}
      onClose={onClose}
    />
  );
}
