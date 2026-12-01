import React, { useState } from 'react';
import { useTheme } from '../hooks/useTheme';

interface FormFieldProps {
  label?: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

interface FormProps {
  fields: FormFieldProps[];
  onSubmit: (values: Record<string, string>) => void;
  submitLabel?: string;
  isLoading?: boolean;
}

function FormField({ label, type = 'text', placeholder, value, onChange, error, required, disabled }: FormFieldProps) {
  const { theme } = useTheme();

  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: 'block',
          marginBottom: 8,
          fontSize: 14,
          fontWeight: 600,
          color: theme.colors.textPrimary,
          transition: `color ${theme.transition}`
        }}>
          {label} {required && <span style={{ color: theme.colors.error }}>*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: 8,
          border: error ? `2px solid ${theme.colors.error}` : `1px solid ${theme.colors.border}`,
          fontSize: 14,
          fontFamily: 'inherit',
          backgroundColor: theme.colors.card,
          color: theme.colors.textPrimary,
          transition: `all ${theme.transition}`,
          boxSizing: 'border-box',
          outline: 'none',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = theme.colors.primary;
          e.target.style.boxShadow = '0 0 0 3px rgba(240, 98, 146, 0.1)';
        }}
        onBlur={(e) => {
          if (!error) {
            e.target.style.borderColor = theme.colors.border;
            e.target.style.boxShadow = 'none';
          }
        }}
      />
      {error && (
        <p style={{ marginTop: 4, fontSize: 12, color: theme.colors.error, margin: '4px 0 0 0', transition: `color ${theme.transition}` }}>
          {error}
        </p>
      )}
    </div>
  );
}

export { FormField };

export default function Form({ fields, onSubmit, submitLabel = 'Enviar', isLoading }: FormProps) {
  const { theme } = useTheme();
  const [values, setValues] = useState<Record<string, string>>(
    fields.reduce((acc, f) => ({ ...acc, [f.label || '']: '' }), {})
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit}>
      {fields.map((field, idx) => (
        <FormField
          key={idx}
          {...field}
          value={values[field.label || ''] || ''}
          onChange={(val) => setValues({ ...values, [field.label || '']: val })}
        />
      ))}
      <button
        type="submit"
        disabled={isLoading}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: 8,
          border: 'none',
          backgroundColor: theme.colors.primary,
          color: 'white',
          fontSize: 14,
          fontWeight: 600,
          cursor: isLoading ? 'not-allowed' : 'pointer',
          transition: `all ${theme.transition}`,
          opacity: isLoading ? 0.6 : 1
        }}
        onMouseEnter={(e) => {
          if (!isLoading) {
            (e.target as HTMLButtonElement).style.transform = 'translateY(-2px)';
            (e.target as HTMLButtonElement).style.boxShadow = '0 4px 12px rgba(240, 98, 146, 0.3)';
          }
        }}
        onMouseLeave={(e) => {
          (e.target as HTMLButtonElement).style.transform = 'none';
          (e.target as HTMLButtonElement).style.boxShadow = 'none';
        }}
      >
        {isLoading ? 'Cargando...' : submitLabel}
      </button>
    </form>
  );
}
