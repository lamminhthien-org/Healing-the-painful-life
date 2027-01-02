import React from 'react';
import { Code2, Bug, MessageSquareHeart, ExternalLink } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore.js';
import { PanelShell, useI18n } from './PanelShell.jsx';

const REPO_URL = 'https://github.com/lamminhthien-org/peaceful-walk';

const GITHUB_ITEMS = [
  {
    id: 'btn-github-code',
    href: REPO_URL,
    labelKey: 'githubViewCode',
    descKey: 'githubViewCodeDesc',
    Icon: Code2,
  },
  {
    id: 'btn-github-issue',
    href: `${REPO_URL}/issues/new`,
    labelKey: 'githubReportIssue',
    descKey: 'githubReportIssueDesc',
    Icon: Bug,
  },
  {
    id: 'btn-github-feedback',
    href: `${REPO_URL}/issues/new?labels=feedback&title=Feedback%3A+`,
    labelKey: 'githubFeedback',
    descKey: 'githubFeedbackDesc',
    Icon: MessageSquareHeart,
  },
];

export function GithubPanel() {
  const closePanel = useGameStore((s) => s.closePanel);
  const { t } = useI18n();

  return (
    <PanelShell
      id="panel-github"
      panelKey="github"
      title={t('githubTitle')}
      ariaLabel={t('githubAria')}
      className="panel-github w-[min(276px,calc(100vw-24px))] p-3"
    >
      <div className="github-menu-list">
        {GITHUB_ITEMS.map(({ id, href, labelKey, descKey, Icon }) => (
          <a
            key={id}
            id={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => closePanel('github')}
            className="github-menu-item"
          >
            <span className="github-menu-icon" aria-hidden="true">
              <Icon className="ui-icon h-[18px] w-[18px]" strokeWidth={1.85} />
            </span>
            <span className="github-menu-text">
              <span className="github-menu-label">{t(labelKey)}</span>
              <span className="github-menu-desc">{t(descKey)}</span>
            </span>
            <ExternalLink
              className="github-menu-ext h-3.5 w-3.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </PanelShell>
  );
}
