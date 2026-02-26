/**
 * GET  /api/library/stats  — cost tracking aggregations
 * Query params: days (default 30), months (default 6)
 */

import { NextRequest, NextResponse } from "next/server";
import { getCostSummary, getCostByModel, getDailyCosts, getMonthlyCosts } from "@/lib/localDb";

export async function GET(req: NextRequest) {
  try {
    const p      = req.nextUrl.searchParams;
    const days   = p.get("days")   ? parseInt(p.get("days")!)   : 30;
    const months = p.get("months") ? parseInt(p.get("months")!) : 6;

    const summary  = getCostSummary();
    const byModel  = getCostByModel();
    const daily    = getDailyCosts(days);
    const monthly  = getMonthlyCosts(months);

    return NextResponse.json({ summary, byModel, daily, monthly });
  } catch (err: any) {
    console.error("[library/stats GET]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
