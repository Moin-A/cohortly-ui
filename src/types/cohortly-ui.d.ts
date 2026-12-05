// @cohortly/ui's Button and TextInput pass any other prop through to the real
// <button>/<a> and <input> (type="submit", onClick, required, autoComplete,
// ...), but its types don't declare them. Remove this once the package's
// index.d.ts includes them.
import type { ButtonHTMLAttributes, InputHTMLAttributes } from 'react'

declare module '@cohortly/ui' {
  interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonProps> {}
  interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, keyof TextInputProps> {}
}
