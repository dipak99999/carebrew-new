/**
 * Portal-aware navigation utilities.
 *
 * The original portal pages (Doctor, Hospital Admin, etc.) use paths like
 * `/cases`, `/doctors/add`, `/treatments/create` without portal prefixes.
 * In the unified portal, these need to become `/doctor/cases`, `/hospital/doctors/add`, etc.
 *
 * This module provides a hook and component that automatically prepend the
 * active portal prefix to navigation paths.
 */

import { useCallback } from 'react';
import { useNavigate as useRRNavigate, useLocation, NavigateOptions } from 'react-router-dom';

// Portal prefix map
const PORTAL_PREFIXES: Record<string, string> = {
  doctor: '/doctor',
  'hospital-admin': '/hospital',
  'hospital-mgmt': '/management',
  patient: '/patient',
};

// Paths that should NOT be prefixed (global routes)
const GLOBAL_PATHS = ['/login', '/register', '/select-portal', '/forgot-password', '/'];

/**
 * Detect current portal from URL path
 */
function detectPortalFromPath(pathname: string): string | null {
  if (pathname.startsWith('/doctor')) return 'doctor';
  if (pathname.startsWith('/hospital')) return 'hospital-admin';
  if (pathname.startsWith('/management')) return 'hospital-mgmt';
  if (pathname.startsWith('/patient')) return 'patient';
  return null;
}

/**
 * Rewrite a path to include the portal prefix.
 * Examples:
 *   /cases → /doctor/cases (when on doctor portal)
 *   /doctors/add → /hospital/doctors/add (when on hospital portal)
 *   /hospital/doctors → /hospital/doctors (already prefixed, no change)
 *   /login → /login (global path, no change)
 */
export function rewritePath(path: string, currentPathname: string): string {
  // Don't rewrite empty, hash, or external paths
  if (!path || path.startsWith('#') || path.startsWith('http') || path.startsWith('mailto:')) return path;

  // Don't rewrite global paths
  if (GLOBAL_PATHS.includes(path)) return path;

  // Don't rewrite if already has a portal prefix
  if (path.startsWith('/doctor') || path.startsWith('/hospital') || path.startsWith('/management') || path.startsWith('/patient')) {
    return path;
  }

  // Detect current portal from URL
  const portal = detectPortalFromPath(currentPathname);
  if (!portal) return path;

  const prefix = PORTAL_PREFIXES[portal];
  if (!prefix) return path;

  // Prepend prefix
  return `${prefix}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Drop-in replacement for useNavigate that auto-prefixes portal paths
 */
export function usePortalNavigate() {
  const navigate = useRRNavigate();
  const location = useLocation();

  return useCallback(
    (to: string | number, options?: NavigateOptions) => {
      if (typeof to === 'number') {
        navigate(to);
      } else {
        navigate(rewritePath(to, location.pathname), options);
      }
    },
    [navigate, location.pathname]
  );
}
