/* eslint-disable max-lines */
// Supabase Database tipleri — görev belgesindeki şemadan elle yazılmıştır.
// Supabase CLI erişimi açıldığında şu komutla BU DOSYANIN ÜZERİNE yaz:
//   npx supabase gen types typescript --project-id bstmejtpcpwlxcroqtlr > types/supabase.ts
// Şema `public` şemasındadır; RLS tüm tablolarda açıktır.

export type MediaType = "movie" | "tv";
export type UserRole = "user" | "admin";
export type RecommendationStatus = "pending" | "approved" | "rejected";
export type MoodKind = "mood" | "genre" | "platform" | "year" | "type";
export type ConsentType = "privacy_notice" | "terms" | "marketing";
export type ReportReason = "spam" | "hakaret" | "kisisel_veri" | "telif" | "diger";
export type ReportStatus = "open" | "resolved" | "dismissed";
export type AuthorRank = "Yeni Üye" | "Aktif Yorumcu" | "Deneyimli Yorumcu" | "Usta Yorumcu";

export type ProfileRow = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  show_activity: boolean;
  comment_count: number;
  created_at: string;
}

export type MoodRow = {
  id: number;
  slug: string;
  name: string;
  kind: MoodKind;
  description: string | null;
  emoji: string | null;
  color: string | null;
  sort_order: number;
  is_featured: boolean;
}

export type TitleRow = {
  id: number;
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  original_title: string | null;
  year: number | null;
  poster_path: string | null;
  view_count: number;
  comment_count: number;
  like_count: number;
  watched_count: number;
  watchlist_count: number;
  created_by: string | null;
  created_at: string;
}

export type TitleCardRow = {
  id: number;
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  original_title: string | null;
  year: number | null;
  poster_path: string | null;
  view_count: number;
  comment_count: number;
  like_count: number;
  watched_count: number;
  watchlist_count: number;
  created_at: string;
  primary_mood_slug: string | null;
  primary_mood_name: string | null;
  views_today: number;
}

export type CommentRow = {
  id: number;
  title_id: number | null;
  user_id: string | null;
  parent_id: number | null;
  body: string;
  is_hidden: boolean;
  is_pinned: boolean;
  like_count: number;
  created_at: string;
  // v_comments ekstra alanları
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  author_rank: AuthorRank | null;
  author_is_admin: boolean | null;
  liked_by_me: boolean | null;
}

export type RecommendationRow = {
  id: number;
  user_id: string;
  title_id: number;
  note: string | null;
  suggested_mood_id: number | null;
  status: RecommendationStatus;
  reject_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export type ApprovedRecommendationRow = {
  recommendation_id: number;
  note: string | null;
  reviewed_at: string | null;
  recommended_at: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  title_id: number;
  tmdb_id: number;
  media_type: MediaType;
  title: string;
  year: number | null;
  poster_path: string | null;
  primary_mood_slug: string | null;
  primary_mood_name: string | null;
  view_count: number;
  comment_count: number;
  like_count: number;
}

export type UserTitleRow = {
  user_id: string;
  title_id: number;
  watched: boolean;
  in_watchlist: boolean;
  liked: boolean;
  created_at: string;
  updated_at: string;
}

export type CuratedPickRow = {
  id: number;
  title_id: number;
  mood_id: number | null;
  note: string | null;
  featured: boolean;
  position: number;
  created_by: string;
  created_at: string;
}

export type ConsentRow = {
  id: number;
  user_id: string;
  consent_type: ConsentType;
  version: string;
  accepted: boolean;
  created_at: string;
}

export type CommentReportRow = {
  id: number;
  comment_id: number;
  reporter_id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export type ProfileStatsRow = {
  user_id: string;
  username: string;
  comment_count: number;
  approved_recommendation_count: number;
  liked_count: number;
  watched_count: number;
  watchlist_count: number;
  rank_title: string;
}

export type TopCommenterRow = {
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  comment_count: number;
  rank_title: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id?: string;
          username?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          show_activity?: boolean;
          comment_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          show_activity?: boolean;
          comment_count?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      moods: {
        Row: MoodRow;
        Insert: {
          id?: number;
          slug?: string;
          name?: string;
          kind?: MoodKind;
          description?: string | null;
          emoji?: string | null;
          color?: string | null;
          sort_order?: number;
          is_featured?: boolean;
        };
        Update: {
          id?: number;
          slug?: string;
          name?: string;
          kind?: MoodKind;
          description?: string | null;
          emoji?: string | null;
          color?: string | null;
          sort_order?: number;
          is_featured?: boolean;
        };
        Relationships: [];
      };
      titles: {
        Row: TitleRow;
        Insert: {
          id?: number;
          tmdb_id?: number;
          media_type?: MediaType;
          title?: string;
          original_title?: string | null;
          year?: number | null;
          poster_path?: string | null;
          view_count?: number;
          comment_count?: number;
          like_count?: number;
          watched_count?: number;
          watchlist_count?: number;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          tmdb_id?: number;
          media_type?: MediaType;
          title?: string;
          original_title?: string | null;
          year?: number | null;
          poster_path?: string | null;
          view_count?: number;
          comment_count?: number;
          like_count?: number;
          watched_count?: number;
          watchlist_count?: number;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      curated_picks: {
        Row: CuratedPickRow;
        Insert: {
          id?: number;
          title_id?: number;
          mood_id?: number | null;
          note?: string | null;
          featured?: boolean;
          position?: number;
          created_by?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          title_id?: number;
          mood_id?: number | null;
          note?: string | null;
          featured?: boolean;
          position?: number;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      recommendations: {
        Row: RecommendationRow;
        Insert: {
          id?: number;
          user_id?: string;
          title_id?: number;
          note?: string | null;
          suggested_mood_id?: number | null;
          status?: RecommendationStatus;
          reject_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          title_id?: number;
          note?: string | null;
          suggested_mood_id?: number | null;
          status?: RecommendationStatus;
          reject_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: CommentRow;
        Insert: {
          id?: number;
          title_id?: number | null;
          user_id?: string | null;
          parent_id?: number | null;
          body?: string;
          is_hidden?: boolean;
          is_pinned?: boolean;
          like_count?: number;
          created_at?: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          author_rank?: AuthorRank | null;
          author_is_admin?: boolean | null;
          liked_by_me?: boolean | null;
        };
        Update: {
          id?: number;
          title_id?: number | null;
          user_id?: string | null;
          parent_id?: number | null;
          body?: string;
          is_hidden?: boolean;
          is_pinned?: boolean;
          like_count?: number;
          created_at?: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          author_rank?: AuthorRank | null;
          author_is_admin?: boolean | null;
          liked_by_me?: boolean | null;
        };
        Relationships: [];
      };
      user_titles: {
        Row: UserTitleRow;
        Insert: {
          user_id?: string;
          title_id?: number;
          watched?: boolean;
          in_watchlist?: boolean;
          liked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          title_id?: number;
          watched?: boolean;
          in_watchlist?: boolean;
          liked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consents: {
        Row: ConsentRow;
        Insert: {
          id?: number;
          user_id?: string;
          consent_type?: ConsentType;
          version?: string;
          accepted?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          consent_type?: ConsentType;
          version?: string;
          accepted?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      comment_reports: {
        Row: CommentReportRow;
        Insert: {
          id?: number;
          comment_id?: number;
          reporter_id?: string;
          reason?: ReportReason;
          details?: string | null;
          status?: ReportStatus;
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          comment_id?: number;
          reporter_id?: string;
          reason?: ReportReason;
          details?: string | null;
          status?: ReportStatus;
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      title_moods: {
        Row: { title_id: number, mood_id: number, is_primary: boolean };
        Insert: { title_id?: number, mood_id?: number, is_primary?: boolean };
        Update: { title_id?: number, mood_id?: number, is_primary?: boolean };
        Relationships: [];
      };
      comment_likes: {
        Row: { comment_id: number, user_id: string };
        Insert: { comment_id?: number, user_id?: string };
        Update: { comment_id?: number, user_id?: string };
        Relationships: [];
      };
      title_views_daily: {
        Row: { title_id: number, day: string, views: number };
        Insert: { title_id?: number, day?: string, views?: number };
        Update: { title_id?: number, day?: string, views?: number };
        Relationships: [];
      };
    };
    Views: {
      v_title_cards: { Row: TitleCardRow; Relationships: [] };
      v_comments: { Row: CommentRow; Relationships: [] };
      v_approved_recommendations: { Row: ApprovedRecommendationRow; Relationships: [] };
      profile_stats: { Row: ProfileStatsRow; Relationships: [] };
    };
    Functions: {
      ensure_title: {
        Args: {
          p_tmdb_id: number;
          p_media_type: string;
          p_title: string;
          p_original_title?: string | null;
          p_year?: number | null;
          p_poster_path?: string | null;
        };
        Returns: number;
      };
      submit_recommendation: {
        Args: {
          p_tmdb_id: number;
          p_media_type: string;
          p_title: string;
          p_original_title?: string | null;
          p_year?: number | null;
          p_poster_path?: string | null;
          p_note?: string | null;
          p_suggested_mood_id?: number | null;
        };
        Returns: number;
      };
      increment_view: { Args: { p_title_id: number }; Returns: undefined };
      top_commenters: {
        Args: { p_period: string; p_limit: number };
        Returns: TopCommenterRow[];
      };
      random_title_by_mood: {
        Args: { p_mood_slug: string; p_media_type?: string | null };
        Returns: TitleRow[];
      };
      record_consent: {
        Args: { p_type: string; p_version: string; p_accepted?: boolean };
        Returns: undefined;
      };
      export_my_data: { Args: Record<string, never>; Returns: unknown };
      delete_my_account: { Args: Record<string, never>; Returns: undefined };
      approve_recommendation: {
        Args: {
          p_recommendation_id: number;
          p_primary_mood_id?: number | null;
          p_extra_mood_ids?: number[];
        };
        Returns: undefined;
      };
      reject_recommendation: {
        Args: { p_recommendation_id: number; p_reason?: string | null };
        Returns: undefined;
      };
      set_title_primary_mood: {
        Args: { p_title_id: number; p_mood_id: number };
        Returns: undefined;
      };
    };
  };
}
