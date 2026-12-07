import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { exportTemplateMutation, importPreviewMutation } from '../api/mutations';
import type { ImportPreviewResult } from '../api/types';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB, matches the backend limit

interface AvailabilityImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  weekLabel: string;
  /** Week range (YYYY-MM-DD) the template / import applies to. */
  startDate: string;
  endDate: string;
  /** Branch filter; scopes the exported template. */
  storeId?: string;
  /** userId → full name, to label the preview rows. */
  staffNames: Record<string, string>;
  /** Puts the valid preview rows onto the matrix draft. */
  onApply: (items: ImportPreviewResult['items']) => void;
}

export function AvailabilityImportDialog({
  open,
  onOpenChange,
  weekLabel,
  ...rest
}: AvailabilityImportDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>{t('availabilities.import.title')}</DialogTitle>
          <DialogDescription>{t('availabilities.import.week', { weekLabel })}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the chosen file and preview reset each time. */}
        {open ? (
          <ImportSteps
            startDate={rest.startDate}
            endDate={rest.endDate}
            storeId={rest.storeId}
            staffNames={rest.staffNames}
            onApply={rest.onApply}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

interface ImportStepsProps {
  startDate: string;
  endDate: string;
  storeId?: string;
  staffNames: Record<string, string>;
  onApply: (items: ImportPreviewResult['items']) => void;
  onClose: () => void;
}

function ImportSteps({
  startDate,
  endDate,
  storeId,
  staffNames,
  onApply,
  onClose
}: ImportStepsProps) {
  const { t } = useTranslation();
  const exportTemplate = useMutation(exportTemplateMutation);
  const preview = useMutation(importPreviewMutation);
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleExport = () =>
    exportTemplate.mutate(
      { startDate, endDate, storeId },
      {
        onSuccess: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `lich-ranh-mau-${startDate}_${endDate}.xlsx`;
          a.click();
          URL.revokeObjectURL(url);
        },
        onError: (error) => toast.error(error.message || t('availabilities.import.exportError'))
      }
    );

  const handleFile = (selected: File | undefined) => {
    if (!selected) return;
    preview.reset();
    setFileName(null);
    if (!selected.name.toLowerCase().endsWith('.xlsx')) {
      setFileError(t('availabilities.import.onlyXlsx'));
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setFileError(t('availabilities.import.tooLarge'));
      return;
    }
    setFileError(null);
    setFileName(selected.name);
    // Validate right away; nothing is saved until the user confirms.
    preview.mutate({ file: selected, startDate, endDate });
  };

  const result = preview.data;
  const canConfirm = Boolean(result && result.validCount > 0);

  return (
    <>
      <div className='flex max-h-[60vh] flex-col gap-4 overflow-y-auto'>
        <section className='flex flex-col gap-2'>
          <h4 className='text-sm font-medium'>{t('availabilities.import.step1')}</h4>
          <Button
            variant='outline'
            className='w-fit'
            disabled={exportTemplate.isPending}
            onClick={handleExport}
          >
            {exportTemplate.isPending ? (
              <Spinner className='mr-1 h-4 w-4' />
            ) : (
              <Icons.upload className='mr-1 h-4 w-4 rotate-180' />
            )}{' '}
            {t('availabilities.import.exportTemplate')}
          </Button>
        </section>

        <section className='flex flex-col gap-2'>
          <h4 className='text-sm font-medium'>{t('availabilities.import.step2')}</h4>
          <input
            ref={inputRef}
            type='file'
            accept='.xlsx'
            className='hidden'
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              // Allow re-selecting the same file after fixing it.
              e.target.value = '';
            }}
          />
          <button
            type='button'
            disabled={preview.isPending}
            onClick={() => inputRef.current?.click()}
            className='flex flex-col items-center gap-1 rounded-lg border border-dashed p-6 text-sm text-muted-foreground transition-colors hover:bg-muted disabled:opacity-60'
          >
            <Icons.upload className='h-6 w-6' />
            {fileName ? (
              <span className='font-medium text-foreground'>{fileName}</span>
            ) : (
              <span>{t('availabilities.import.pickHint')}</span>
            )}
          </button>
          {fileError ? <p className='text-sm text-destructive'>{fileError}</p> : null}
        </section>

        <section className='flex flex-col gap-2'>
          <h4 className='text-sm font-medium'>{t('availabilities.import.resultTitle')}</h4>
          <div className='rounded-lg border p-3 text-sm'>
            {preview.isPending ? (
              <span className='flex items-center gap-2 text-muted-foreground'>
                <Spinner className='h-4 w-4' /> {t('availabilities.import.checking')}
              </span>
            ) : preview.isError ? (
              <span className='text-destructive'>
                {preview.error.message || t('availabilities.import.checkError')}
              </span>
            ) : result ? (
              <PreviewResult result={result} staffNames={staffNames} />
            ) : (
              <span className='text-muted-foreground'>{t('availabilities.import.emptyHint')}</span>
            )}
          </div>
        </section>
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={onClose}>
          {t('actions.cancel')}
        </Button>
        <Button
          disabled={!canConfirm}
          onClick={() => {
            if (!result) return;
            onApply(result.items);
            toast.success(t('availabilities.import.appliedToast', { count: result.items.length }));
            onClose();
          }}
        >
          {t('availabilities.import.confirm')}
        </Button>
      </DialogFooter>
    </>
  );
}

function PreviewResult({
  result,
  staffNames
}: {
  result: ImportPreviewResult;
  staffNames: Record<string, string>;
}) {
  const { t } = useTranslation();

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap gap-4'>
        <span className='flex items-center gap-1.5'>
          <span className='size-2 rounded-full bg-success' />
          {t('availabilities.import.validCount')} <b>{result.validCount}</b>
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='size-2 rounded-full bg-destructive' />
          {t('availabilities.import.errorCount')} <b>{result.errorCount}</b>
        </span>
      </div>

      {result.errors.length > 0 ? (
        <ul className='flex flex-col gap-1 rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive'>
          {result.errors.map((err) => (
            <li key={`${err.row}-${err.column ?? ''}-${err.message}`}>
              {t('availabilities.import.rowError', { row: err.row })}
              {err.fullName ? ` (${err.fullName})` : ''}
              {err.column
                ? t('availabilities.import.columnError', { column: err.column })
                : ''}:{' '}
              {err.message}
            </li>
          ))}
        </ul>
      ) : null}

      {result.items.length > 0 ? (
        <ul className='flex flex-col divide-y rounded-md border'>
          {result.items.map((item) => (
            <li key={item.userId} className='flex items-center justify-between px-2 py-1.5'>
              <span className='truncate'>{staffNames[item.userId] ?? item.userId}</span>
              <span className='shrink-0 text-xs text-muted-foreground'>
                {t('availabilities.import.shiftsCount', { count: item.slots.length })}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
