import { useTranslation } from 'react-i18next';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { useLanguage } from './language-provider';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            aria-label={t('language.label')}
            className='gap-1.5 text-muted-foreground hover:text-foreground'
          />
        }
      >
        <Icons.globe className='h-4 w-4' aria-hidden='true' />
        <span className='text-xs font-medium uppercase'>{language}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => setLanguage(lang)}
            className='flex items-center justify-between gap-3'
          >
            <span>{t(`language.${lang}`)}</span>
            {language === lang ? <Icons.check className='h-4 w-4 text-primary' /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
