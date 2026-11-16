import { useId, useMemo, useRef, useState, useEffect } from 'react';

/**
 * options: [{ value, label }]
 * Searchable single-select. Falls back to a plain <select> for very short lists.
 */
export function SelectDropdown({ label, error, hint, options, value, onChange, placeholder = 'Select…', searchable = true, className = '' }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filtered = useMemo(() => {
    if (!query) return options;
    return options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  }, [options, query]);

  const selected = options.find((o) => String(o.value) === String(value));

  if (!searchable) {
    const hasEmptyOption = options.some((o) => o.value === '');
    return (
      <div className={`field ${error ? 'has-error' : ''} ${className}`}>
        {label && <label htmlFor={id}>{label}</label>}
        <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}>
          {!hasEmptyOption && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {error && <div className="field-error">{error}</div>}
        {!error && hint && <div className="field-hint">{hint}</div>}
      </div>
    );
  }

  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`} ref={wrapRef}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className="dropdown-wrap">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-invalid={!!error}
          value={open ? query : selected?.label || ''}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery('');
          }}
          onChange={(e) => setQuery(e.target.value)}
        />
        {open && (
          <div className="dropdown-menu" role="listbox">
            {filtered.length === 0 && <div className="dropdown-menu-item muted">No matches</div>}
            {filtered.map((o) => (
              <div
                key={o.value}
                role="option"
                aria-selected={String(o.value) === String(value)}
                className={`dropdown-menu-item ${String(o.value) === String(value) ? 'active' : ''}`}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                  setQuery('');
                }}
              >
                {o.label}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <div className="field-error">{error}</div>}
      {!error && hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
