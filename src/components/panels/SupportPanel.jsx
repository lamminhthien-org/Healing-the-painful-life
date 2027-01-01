import React from 'react';
import { PanelShell, useI18n } from './PanelShell.jsx';

export function SupportPanel() {
  const { t } = useI18n();

  return (
    <PanelShell
      id="panel-support"
      panelKey="support"
      title={t('supportTitle')}
      ariaLabel={t('supportAria')}
      className="panel-support"
    >
      <p className="panel-desc">{t('supportDesc')}</p>
      <ul className="support-list">
        <li>{t('supportItem1')}</li>
        <li>{t('supportItem2')}</li>
        <li>{t('supportItem3')}</li>
      </ul>
    </PanelShell>
  );
}
