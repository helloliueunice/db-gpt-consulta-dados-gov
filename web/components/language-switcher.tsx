import { STORAGE_LANG_KEY } from '@/utils/constants/index';
import { momentLocaleFor, normalizeUiLanguage, UI_LANGUAGE_OPTIONS, UiLanguage } from '@/utils/locale';
import { GlobalOutlined } from '@ant-design/icons';
import { Popover } from 'antd';
import moment from 'moment';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

interface LanguageSwitcherProps {
  className?: string;
  iconClassName?: string;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className, iconClassName }) => {
  const { t, i18n } = useTranslation();
  const current = normalizeUiLanguage(i18n.language);

  const handleChangeLang = useCallback(
    (language: UiLanguage) => {
      i18n.changeLanguage(language);
      moment.locale(momentLocaleFor(language));
      localStorage.setItem(STORAGE_LANG_KEY, language);
    },
    [i18n],
  );

  const content = (
    <div className='flex flex-col min-w-[140px] py-1'>
      {UI_LANGUAGE_OPTIONS.map(option => (
        <button
          key={option.key}
          type='button'
          className={`text-left px-3 py-1.5 text-sm rounded hover:bg-black/5 dark:hover:bg-white/10 ${
            current === option.key ? 'font-semibold' : ''
          }`}
          onClick={() => handleChangeLang(option.key)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );

  return (
    <Popover content={content} trigger='click' placement='top'>
      <div
        className={className}
        title={t('language')}
        role='button'
        aria-label={t('language')}
      >
        <GlobalOutlined className={iconClassName} />
      </div>
    </Popover>
  );
};

export default LanguageSwitcher;
