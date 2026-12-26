"use client";

import * as React from "react";

import { setTrafficOptOut } from "@/lib/traffic/optOut";

/**
 * Opening /admin marks this browser as "don't measure": /api/traffic already
 * skips signed-in admins, this also covers their visits while signed out.
 */
export default function AdminTrafficExclusion() {
  React.useEffect(() => setTrafficOptOut(true), []);
  return null;
}
