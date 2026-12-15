// /tv/{id}/season/{n}/episode/{m} yanıtı için tipler.
import type { CastMember, Credits, ExternalIds, ImageAsset, VideoResult } from "./detail-types";
import type { TvEpisodeModel } from "./season-types";

export interface EpisodeCredits extends Credits {
  guest_stars?: CastMember[];
}

export interface TvEpisodeDetailModel extends TvEpisodeModel {
  production_code?: string | null;
  episode_type?: string;
  images?: { stills?: ImageAsset[] };
  external_ids?: ExternalIds;
  credits?: EpisodeCredits;
  videos?: { results?: VideoResult[] };
}
