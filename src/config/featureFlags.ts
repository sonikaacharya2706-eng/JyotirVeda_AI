/**
 * Developer Feature Flags
 *
 * Developers can toggle integrations cleanly via environment variables (.env)
 * or by changing the default constants below without removing any implementation code.
 */

// Flip to `true` (or set VITE_ENABLE_GOOGLE_MAPS="true" in .env) to re-enable Google Maps integration.
const DEFAULT_ENABLE_GOOGLE_MAPS = false;

// Flip to `true` (or set VITE_ENABLE_INTERACTIVE_MAP="true" in .env) to re-enable the interactive map view.
const DEFAULT_ENABLE_INTERACTIVE_MAP = false;

const envObj = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const rawGoogleMapsEnv = envObj?.VITE_ENABLE_GOOGLE_MAPS;
const rawInteractiveMapEnv = envObj?.VITE_ENABLE_INTERACTIVE_MAP;

export const FEATURE_FLAGS = {
  ENABLE_GOOGLE_MAPS:
    rawGoogleMapsEnv !== undefined
      ? String(rawGoogleMapsEnv).toLowerCase() === 'true'
      : DEFAULT_ENABLE_GOOGLE_MAPS,
  ENABLE_INTERACTIVE_MAP:
    rawInteractiveMapEnv !== undefined
      ? String(rawInteractiveMapEnv).toLowerCase() === 'true'
      : DEFAULT_ENABLE_INTERACTIVE_MAP,
} as const;
