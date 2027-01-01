import type { RadiantArcsStop } from "@okrenahealth/ui/illustrations/radiant-arcs-gradient";

/**
 * The marketing website's hero background ("Layered Teal Radiant Arcs" in
 * Figma), as `HERO_ARCS_STOPS` in marketing-module: a teal glow centred just
 * below the field, crossed by three crisp rings, each a step darker
 * outwards, on deep green. Distances are percentages of the field's width,
 * from the glow's centre. Onboarding's brand panels use the same artwork so
 * the product opens the way the website closes.
 */
export const HERO_ARCS_STOPS: readonly RadiantArcsStop[] = [
  { colour: "#01bc9e", distance: 0 },
  { colour: "#01ba9c", distance: 5.5 },
  { colour: "#02ac8f", distance: 20.4 },
  { colour: "#01997e", distance: 30.3 },
  // The inner ring's edge.
  { colour: "#018c76", distance: 39.1 },
  { colour: "#02806d", distance: 39.1 },
  // The middle ring's edge.
  { colour: "#027968", distance: 50.3 },
  { colour: "#016a5d", distance: 50.3 },
  // The outer ring's edge.
  { colour: "#026055", distance: 60 },
  { colour: "#005a50", distance: 60 },
  { colour: "#025b51", distance: 80 },
];

/**
 * How far below the panel's bottom edge the glow's centre sits, in percent
 * of the panel's longer side. The welcome panel is tall and narrow where the
 * website's hero is wide, so its rings are measured against its height and
 * start almost at its foot; that keeps the same sweep across the panel
 * rather than a thin glow along the bottom.
 */
export const SETUP_PANEL_ARCS_CENTRE_BELOW_BOTTOM = 4;
