/**
 * Theme colours for the GitLab-style illustrations, so artwork follows each
 * application's palette instead of carrying fixed brand colours.
 */
export const ILLUSTRATION_COLOURS = {
  stroke: "hsl(var(--foreground))",
  /** The background disc; containers can override `--illustration-base`. */
  base: "var(--illustration-base, hsl(var(--secondary)))",
  surface: "hsl(var(--background))",
  accentSubtle: "oklch(var(--brand-gold-subtle))",
  accentStrong: "oklch(var(--brand-gold))",
  /** Brand gold, used as a highlight accent in product illustrations. */
  accent: "oklch(var(--brand-gold))",
  /** Pale strokes for secondary detail marks. */
  detail: "color-mix(in srgb, hsl(var(--primary)) 35%, hsl(var(--background)))",
  warning: "var(--alert-warning-border)",
  error: "var(--alert-error-border)",
  /* Isometric artwork shades, mixed from theme colours. */
  primary: "hsl(var(--primary))",
  primaryShade: "color-mix(in srgb, hsl(var(--primary)) 72%, black)",
  primaryTint: "color-mix(in srgb, hsl(var(--primary)) 82%, white)",
  border: "oklch(var(--border))",
  gold: "oklch(var(--brand-gold))",
  goldShade: "color-mix(in srgb, oklch(var(--brand-gold)) 82%, black)",
} as const;

export const ILLUSTRATION_STROKE = {
  stroke: ILLUSTRATION_COLOURS.stroke,
  strokeWidth: 2,
  strokeLinecap: "square",
} as const;

export const ILLUSTRATION_DETAIL_STROKE = {
  stroke: ILLUSTRATION_COLOURS.detail,
  strokeWidth: 2,
  strokeLinecap: "square",
} as const;

export const ILLUSTRATION_SURFACE_STROKE = {
  stroke: ILLUSTRATION_COLOURS.surface,
  strokeWidth: 2,
  strokeLinecap: "round",
} as const;

/*
 * Artwork adapted from GitLab SVGs (https://gitlab.com/gitlab-org/gitlab-svgs).
 *
 * Copyright (c) 2011-present GitLab Inc.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
