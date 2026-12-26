import { type FormEvent, useRef } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  onClear?: () => void;
  placeholder?: string;
  size?: 'large' | 'compact';
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Ask a question about Information Retrieval…',
  size = 'large',
  disabled = false,
  autoFocus = false,
  id = 'lexora-search-input',
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    onSubmit(value);
  };

  const handleClear = () => {
    onChange('');
    onClear?.();
    inputRef.current?.focus();
  };

  const isLarge = size === 'large';

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full">
      <label htmlFor={id} className="sr-only">
        Search the Lexora XML knowledge base
      </label>
      <div
        className={`editorial-card group flex transition-all focus-within:border-maroon/60 focus-within:ring-4 focus-within:ring-maroon/10 ${
          isLarge
            ? 'flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center sm:p-2.5'
            : 'flex-col gap-1.5 rounded-xl p-1.5 sm:flex-row sm:items-center sm:gap-2'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            className={`flex shrink-0 items-center justify-center text-muted transition-colors group-focus-within:text-maroon ${
              isLarge ? 'pl-2 sm:pl-3.5' : 'pl-2'
            }`}
          >
            <Search className={isLarge ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
          </span>

          <input
            ref={inputRef}
            id={id}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            autoComplete="off"
            enterKeyHint="search"
            className={`w-full min-w-0 bg-transparent text-base text-ink placeholder:text-muted/80 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              isLarge
                ? 'py-2.5 sm:text-[1.0625rem]'
                : 'py-2 sm:py-1.5 sm:text-[0.95rem]'
            }`}
          />

          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={disabled}
          className={`inline-flex shrink-0 items-center justify-center gap-2 font-medium text-[#FFFCF6] transition-colors bg-[#542C2A] hover:bg-[#3F201E] dark:bg-[#7D3B38] dark:hover:bg-[#934743] focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50 ${
            isLarge
              ? 'w-full rounded-xl px-5 py-3 text-sm sm:w-auto sm:px-6 sm:text-[0.95rem]'
              : 'w-full rounded-lg px-4 py-2.5 text-sm sm:w-auto sm:py-2'
          }`}
        >
          <span>Search</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
