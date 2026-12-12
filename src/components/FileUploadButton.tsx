import React, { useRef } from 'react';

export interface FileUploadButtonProps {
  accept?: string;
  onSelectFile: (file: File) => void;
  className?: string;
  title?: string;
  'aria-label'?: string;
  'data-testid'?: string;
  children: React.ReactNode;
}

/**
 * Scroll-safe file upload trigger.
 * Renders a native <button type="button"> paired with a sibling `display: none` (`hidden`)
 * <input type="file"> instead of `<label><input className="sr-only" /></label>`.
 * Inside overflow-y-auto containers, a `sr-only` file input resolves its absolute static
 * coordinates against <body>, inflating document scrollHeight and jumping scroll to the
 * bottom when clicked/focused. Using `hidden` + button.onClick(() => input.click()) keeps
 * focus on the visible button and completely prevents scroll jumps.
 */
export const FileUploadButton: React.FC<FileUploadButtonProps> = ({
  accept,
  onSelectFile,
  className,
  title,
  'aria-label': ariaLabel,
  'data-testid': dataTestId,
  children,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        title={title}
        aria-label={ariaLabel}
        data-testid={dataTestId}
        onClick={() => inputRef.current?.click()}
        className={className}
      >
        {children}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = '';
        }}
      />
    </>
  );
};
