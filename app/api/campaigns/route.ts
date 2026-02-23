import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * GET /api/campaigns — list all campaigns with party + map info
 */
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("campaigns")
    .select(`
      id,
      name,
      current_map_id,
      current_room_id,
      visited_rooms,
      party_inventory,
      session_count,
      created_at,
      updated_at,
      state
    `)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Enrich with character + map data
  const enriched = await Promise.all(
    (data || []).map(async (campaign) => {
      const { data: chars } = await supabaseAdmin
        .from("characters")
        .select("id, name, class, race, level, hp_current, hp_max, ac, conditions")
        .eq("campaign_id", campaign.id);

      let mapName = null;
      if (campaign.current_map_id) {
        const { data: mapRow } = await supabaseAdmin
          .from("maps")
          .select("map_name")
          .eq("id", campaign.current_map_id)
          .single();
        mapName = mapRow?.map_name ?? null;
      }

      return {
        ...campaign,
        characters: chars || [],
        current_map_name: mapName,
      };
    })
  );

  return NextResponse.json(enriched);
}
