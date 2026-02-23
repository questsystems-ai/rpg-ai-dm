import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * GET /api/campaigns/[id] — full campaign state for gameplay
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaignId = params.id;

  // Campaign
  const { data: campaign, error: campErr } = await supabaseAdmin
    .from("campaigns")
    .select("*")
    .eq("id", campaignId)
    .single();

  if (campErr || !campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  // Characters — try join table first, then fallback
  let characters: any[] = [];

  const { data: joinedChars } = await supabaseAdmin
    .from("campaign_characters")
    .select("character_id, is_active")
    .eq("campaign_id", campaignId)
    .eq("is_active", true);

  if (joinedChars && joinedChars.length > 0) {
    const charIds = joinedChars.map((j) => j.character_id);
    const { data: chars } = await supabaseAdmin
      .from("characters")
      .select("*")
      .in("id", charIds);
    characters = chars || [];
  } else {
    // Fallback: legacy direct campaign_id reference
    const { data: chars } = await supabaseAdmin
      .from("characters")
      .select("*")
      .eq("campaign_id", campaignId);
    characters = chars || [];
  }

  // Current map
  let currentMap = null;
  if (campaign.current_map_id) {
    const { data: mapRow } = await supabaseAdmin
      .from("maps")
      .select("*")
      .eq("id", campaign.current_map_id)
      .single();
    currentMap = mapRow;
  }

  // Recent turns (last 50)
  const { data: turns } = await supabaseAdmin
    .from("turns")
    .select("turn_number, player_input, dm_response, state_changes, created_at")
    .eq("campaign_id", campaignId)
    .order("turn_number", { ascending: true })
    .limit(50);

  // All maps for this adventure (for map selector)
  let allMaps: any[] = [];
  if (campaign.adventure_doc_id) {
    const { data: maps } = await supabaseAdmin
      .from("maps")
      .select("id, map_name, map_type, player_visible, rooms, connections")
      .eq("doc_id", campaign.adventure_doc_id)
      .order("page_number");
    allMaps = maps || [];
  }

  return NextResponse.json({
    campaign,
    characters,
    currentMap,
    turns: turns || [],
    allMaps,
  });
}
