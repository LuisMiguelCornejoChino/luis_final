

import { InjectionToken, isDevMode } from '@angular/core';

const RENDER_URL = 'https://luis-sis414final.onrender.com';

export const API_BASE_URL = new InjectionToken<string>(
  'API_BASE_URL',
  {
    providedIn: 'root',
    factory: () => isDevMode()
      ? '/api'
      : `${RENDER_URL}/api`
  }
);