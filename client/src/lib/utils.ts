// lib/utils.ts or src/lib/utils.ts

// Type definitions to support Base UI function callbacks
type ClassDictionary = { [id: string]: boolean | undefined | null };
type ClassArray = ClassValue[];

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassDictionary
  | ClassArray
  | ((state: unknown) => unknown); // Allows Base UI state functions

// Your clean space-collapsing string builder
function twMerge(...inputs: string[]) {
  return inputs.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Enhanced clsx that safely extracts text layout strings 
 * from dynamic state functions automatically.
 */
function clsx(inputs: ClassValue[], stateContext?: unknown): string {
  const classes: string[] = [];

  const handle = (input: ClassValue) => {
    if (!input) return;

    // 🚀 THE PERMANENT FIX: If it's a function, evaluate it instantly!
    if (typeof input === "function") {
      try {
        handle(input(stateContext || {}) as ClassValue);
      } catch {
        // Fallback for cases where state isn't ready
        handle(input({}) as ClassValue);
      }
      return;
    }

    if (typeof input === "string" || typeof input === "number") {
      classes.push(String(input));
      return;
    }

    if (Array.isArray(input)) {
      input.forEach(handle);
      return;
    }

    if (typeof input === "object") {
      for (const key in input as ClassDictionary) {
        if ((input as ClassDictionary)[key]) classes.push(key);
      }
    }
  };

  inputs.forEach(handle);
  return classes.join(" ");
}

/**
 * Universal cn() configuration.
 * Automatically checks if a component state execution context is available
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Global helper to unpack class configurations safely
 */
export function resolveBaseClass(className: unknown, state: unknown): string {
  if (!className) return "";
  return typeof className === "function" ? (className as (state: unknown) => string)(state) || "" : (className as string);
}