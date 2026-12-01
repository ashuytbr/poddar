export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      events: {
        Row: {
          access_token: string
          allow_downloads: boolean
          allow_original_downloads: boolean
          allow_selfie_search: boolean
          cover_path: string | null
          created_at: string
          event_date: string
          event_type: string
          guest_access_enabled: boolean
          guest_access_expires_at: string | null
          id: string
          location: string
          match_max_distance: number
          name: string
          retention_days: number | null
          status: string
          studio_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          allow_downloads?: boolean
          allow_original_downloads?: boolean
          allow_selfie_search?: boolean
          cover_path?: string | null
          created_at?: string
          event_date: string
          event_type?: string
          guest_access_enabled?: boolean
          guest_access_expires_at?: string | null
          id?: string
          location?: string
          match_max_distance?: number
          name: string
          retention_days?: number | null
          status?: string
          studio_id: string
        }
        Update: {
          access_token?: string
          allow_downloads?: boolean
          allow_original_downloads?: boolean
          allow_selfie_search?: boolean
          cover_path?: string | null
          created_at?: string
          event_date?: string
          event_type?: string
          guest_access_enabled?: boolean
          guest_access_expires_at?: string | null
          id?: string
          location?: string
          match_max_distance?: number
          name?: string
          retention_days?: number | null
          status?: string
          studio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_studio_id_fkey"
            columns: ["studio_id"]
            isOneToOne: false
            referencedRelation: "studios"
            referencedColumns: ["id"]
          },
        ]
      }
      face_embeddings: {
        Row: {
          created_at: string
          embedding: string
          event_id: string
          id: string
          photo_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embedding: string
          event_id: string
          id?: string
          photo_id: string
        }
        Update: {
          created_at?: string
          embedding?: string
          event_id?: string
          id?: string
          photo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "face_embeddings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "face_embeddings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "face_embeddings_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "photos"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_photo_matches: {
        Row: {
          distance: number
          photo_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          distance: number
          photo_id: string
          session_id: string
        }
        Update: {
          distance?: number
          photo_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_photo_matches_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_photo_matches_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "guest_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_sessions: {
        Row: {
          consent_version: string
          consented_at: string
          created_at: string
          download_count: number
          event_id: string
          expires_at: string
          id: string
          match_count: number
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          consent_version: string
          consented_at?: string
          created_at?: string
          download_count?: number
          event_id: string
          expires_at: string
          id?: string
          match_count?: number
          token_hash: string
        }
        Update: {
          consent_version?: string
          consented_at?: string
          created_at?: string
          download_count?: number
          event_id?: string
          expires_at?: string
          id?: string
          match_count?: number
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_role_grants: {
        Row: {
          created_at: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          email?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      photos: {
        Row: {
          content_type: string
          created_at: string
          event_id: string
          face_count: number
          filename: string
          id: string
          size_bytes: number
          status: string
          storage_path: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          content_type: string
          created_at?: string
          event_id: string
          face_count?: number
          filename: string
          id?: string
          size_bytes: number
          status?: string
          storage_path: string
          uploaded_by?: string
        }
        Update: {
          content_type?: string
          created_at?: string
          event_id?: string
          face_count?: number
          filename?: string
          id?: string
          size_bytes?: number
          status?: string
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "photos_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photos_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      studio_members: {
        Row: {
          created_at: string
          email: string
          id: string
          studio_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          studio_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          studio_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "studio_members_studio_id_fkey"
            columns: ["studio_id"]
            isOneToOne: false
            referencedRelation: "studios"
            referencedColumns: ["id"]
          },
        ]
      }
      studios: {
        Row: {
          contact_email: string
          created_at: string
          id: string
          location: string
          name: string
          owner_id: string
          website: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string
          created_at?: string
          id?: string
          location?: string
          name: string
          owner_id: string
          website?: string
        }
        Update: {
          contact_email?: string
          created_at?: string
          id?: string
          location?: string
          name?: string
          owner_id?: string
          website?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      event_stats: {
        Row: {
          access_token: string | null
          allow_downloads: boolean | null
          allow_original_downloads: boolean | null
          allow_selfie_search: boolean | null
          cover_path: string | null
          created_at: string | null
          download_count: number | null
          event_date: string | null
          event_type: string | null
          face_count: number | null
          guest_access_enabled: boolean | null
          guest_access_expires_at: string | null
          guest_views: number | null
          id: string | null
          location: string | null
          match_max_distance: number | null
          name: string | null
          photo_count: number | null
          processed_count: number | null
          retention_days: number | null
          status: string | null
          storage_bytes: number | null
          studio_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          allow_downloads?: boolean | null
          allow_original_downloads?: boolean | null
          allow_selfie_search?: boolean | null
          cover_path?: string | null
          created_at?: string | null
          download_count?: never
          event_date?: string | null
          event_type?: string | null
          face_count?: never
          guest_access_enabled?: boolean | null
          guest_access_expires_at?: string | null
          guest_views?: never
          id?: string | null
          location?: string | null
          match_max_distance?: number | null
          name?: string | null
          photo_count?: never
          processed_count?: never
          retention_days?: number | null
          status?: string | null
          storage_bytes?: never
          studio_id?: string | null
        }
        Update: {
          access_token?: string | null
          allow_downloads?: boolean | null
          allow_original_downloads?: boolean | null
          allow_selfie_search?: boolean | null
          cover_path?: string | null
          created_at?: string | null
          download_count?: never
          event_date?: string | null
          event_type?: string | null
          face_count?: never
          guest_access_enabled?: boolean | null
          guest_access_expires_at?: string | null
          guest_views?: never
          id?: string | null
          location?: string | null
          match_max_distance?: number | null
          name?: string | null
          photo_count?: never
          processed_count?: never
          retention_days?: number | null
          status?: string | null
          storage_bytes?: never
          studio_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_studio_id_fkey"
            columns: ["studio_id"]
            isOneToOne: false
            referencedRelation: "studios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      can_access_event_folder: { Args: { _folder: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      match_event_faces: {
        Args: { _embedding: string; _event: string; _max_distance: number }
        Returns: {
          distance: number
          photo_id: string
        }[]
      }
      owned_studio_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      user_event_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      user_studio_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
    }
    Enums: {
      app_role: "super_admin" | "photographer" | "event_manager"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "photographer", "event_manager"],
    },
  },
} as const
