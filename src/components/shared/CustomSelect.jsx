import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, X } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * CustomSelect – Gestyltes Dropdown passend zum ARDOC-Design.
 *
 * @param {string}   value          – Aktueller Wert
 * @param {function} onChange        – Callback (value) => void
 * @param {Array}    options         – Array von Strings ODER { value, label } Objekten
 * @param {string}   placeholder     – Platzhaltertext
 * @param {boolean}  disabled        – Deaktiviert
 * @param {boolean}  error           – Fehlerzustand (roter Rand)
 * @param {boolean}  allowFreeText   – Erlaubt Freitext-Eingabe (Combobox-Modus)
 * @param {string}   className       – Zusätzliche Container-Klassen
 */
export default function CustomSelect({
  value = '',
  onChange,
  options = [],
  placeholder = 'Bitte wählen…',
  disabled = false,
  error = false,
  allowFreeText = false,
  className = '',
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useRef(`cs-list-${Math.random().toString(36).slice(2, 9)}`).current;

  // Normalize options to { value, label }
  const normalizedOptions = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o
  );

  // Filter options when searching (combobox mode)
  const filteredOptions = search
    ? normalizedOptions.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
      )
    : normalizedOptions;

  // Aktuelles Label finden
  const selectedOption = normalizedOptions.find((o) => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : (allowFreeText ? value : '');

  // Click outside schließt
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [open]);

  // Scroll zum aktiven Element
  useEffect(() => {
    if (open && listRef.current && value) {
      const activeEl = listRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [open, value]);

  // Focus input when opening in free text mode
  useEffect(() => {
    if (open && allowFreeText && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, allowFreeText]);

  // Keyboard-Support
  const handleKeyDown = useCallback((e) => {
    if (disabled) return;
    if (e.key === 'Enter' && !allowFreeText) {
      e.preventDefault();
      setOpen((prev) => !prev);
    } else if (e.key === 'Enter' && allowFreeText && open) {
      e.preventDefault();
      // Accept free text or first filtered match
      if (filteredOptions.length > 0) {
        onChange(filteredOptions[0].value);
      } else if (search.trim()) {
        onChange(search.trim());
      }
      setOpen(false);
      setSearch('');
    } else if (e.key === 'Escape') {
      setOpen(false);
      setSearch('');
    } else if (e.key === 'ArrowDown' && open) {
      e.preventDefault();
      const opts = filteredOptions;
      const idx = opts.findIndex((o) => o.value === value);
      const next = opts[idx + 1] || opts[0];
      if (next) onChange(next.value);
    } else if (e.key === 'ArrowUp' && open) {
      e.preventDefault();
      const opts = filteredOptions;
      const idx = opts.findIndex((o) => o.value === value);
      const prev = opts[idx - 1] || opts[opts.length - 1];
      if (prev) onChange(prev.value);
    }
  }, [disabled, open, value, filteredOptions, onChange, allowFreeText, search]);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setOpen(false);
    setSearch('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearch('');
  };

  const borderClass = error
    ? 'border-terracotta ring-2 ring-terracotta/20'
    : open
    ? 'border-bernstein ring-2 ring-bernstein/20'
    : 'border-sand hover:border-stein/30';

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => !disabled && setOpen((p) => !p)}
        onKeyDown={!allowFreeText ? handleKeyDown : undefined}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between gap-2
          px-4 py-2.5 bg-white border rounded-xl
          text-left transition-all duration-200 outline-none
          ${borderClass}
          ${disabled ? 'opacity-50 cursor-not-allowed bg-sand-50' : 'cursor-pointer'}
        `}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={!displayLabel ? placeholder : undefined}
      >
        <span className={displayLabel ? 'text-waldboden' : 'text-stein'}>
          {displayLabel || placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {allowFreeText && value && (
            <span
              role="button"
              tabIndex={0}
              aria-label={t('common.clear')}
              onClick={handleClear}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); handleClear(e); } }}
              className="p-0.5 rounded hover:bg-sand-100 transition-colors focus:outline-none focus:ring-2 focus:ring-bernstein/40"
            >
              <X size={14} className="text-stein/40" />
            </span>
          )}
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={16} className="text-stein/50" />
          </motion.span>
        </div>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="
              absolute z-50 left-0 right-0 mt-1.5
              bg-white border border-sand rounded-xl
              shadow-elevated overflow-hidden
            "
          >
            {/* Search input for free text mode */}
            {allowFreeText && (
              <div className="px-3 pt-2 pb-1 border-b border-sand-100">
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('cs.searchFree')}
                  className="w-full px-2 py-1.5 text-sm border border-sand-100 rounded-lg
                             outline-none focus:border-bernstein/50 focus:ring-1 focus:ring-bernstein/20
                             placeholder:text-stein/30"
                />
              </div>
            )}

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={placeholder}
              className="overflow-auto max-h-52 py-1"
            >
              {/* Free text option when typing */}
              {allowFreeText && search.trim() && !normalizedOptions.some(
                (o) => o.label.toLowerCase() === search.toLowerCase()
              ) && (
                <li
                  onClick={() => handleSelect(search.trim())}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm cursor-pointer
                             text-terracotta hover:bg-terracotta/5 transition-colors border-b border-sand-100"
                >
                  <span className="text-xs font-medium bg-terracotta/10 text-terracotta px-1.5 py-0.5 rounded">
                    {t('cs.new')}
                  </span>
                  <span className="font-medium">&quot;{search.trim()}&quot; {t('cs.use')}</span>
                </li>
              )}

              {filteredOptions.length === 0 && !search.trim() && (
                <li className="px-4 py-2.5 text-sm text-stein/50 italic">
                  {t('cs.noOptions')}
                </li>
              )}
              {filteredOptions.length === 0 && search.trim() && (
                <li className="px-4 py-2.5 text-sm text-stein/50 italic">
                  {t('cs.noMatch')}
                </li>
              )}
              {filteredOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <li
                    key={option.value}
                    data-active={isSelected}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option.value)}
                    className={`
                      flex items-center justify-between gap-2
                      px-4 py-2.5 text-sm cursor-pointer
                      transition-colors duration-100
                      ${isSelected
                        ? 'bg-bernstein/10 text-waldboden font-medium'
                        : 'text-waldboden hover:bg-sand-50'
                      }
                    `}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check size={14} className="text-bernstein shrink-0" strokeWidth={2.5} />
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
