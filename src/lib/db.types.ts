/**
 * Types for the tables in migrations/, in the shape `gen-types` writes.
 *
 * Written by hand for the first port, because the local stack needs Docker.
 * Once it runs, replace this file with the generated one:
 *   aws amplifygen3 local gen-types --output-file src/lib/db.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ImpactEventType =
  | 'results_shown'
  | 'scheme_shown'
  | 'official_opened'
  | 'checklist_printed'
  | 'result_shared'
  | 'profile_saved';

export type LeftOutKey = 'community' | 'disability' | 'pregnancy' | 'marital';

export type Database = {
  public: {
    Tables: {
      catalog_editors: {
        Row: { user_id: string; added_at: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      catalog_meta: {
        Row: { id: number; catalog_version: number; reviewed_on: string; updated_at: string; updated_by: string | null };
        Insert: never;
        Update: { catalog_version?: number; reviewed_on?: string };
        Relationships: [];
      };
      schemes: {
        Row: {
          scheme_key: string;
          catalog_version: number;
          category: string;
          source_url: string;
          payload: Json;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: { scheme_key: string; catalog_version: number; category: string; source_url: string; payload: Json };
        Update: { catalog_version?: number; category?: string; source_url?: string; payload?: Json };
        Relationships: [];
      };
      household_profiles: {
        Row: {
          id: string;
          owner_id: string;
          label: string;
          locale: 'ta' | 'en';
          share_code: string;
          left_out: LeftOutKey[];
          updated_at: string;
        };
        Insert: { label: string; locale?: 'ta' | 'en'; share_code: string; left_out?: LeftOutKey[] };
        Update: { label?: string; locale?: 'ta' | 'en'; share_code?: string; left_out?: LeftOutKey[] };
        Relationships: [];
      };
      impact_events: {
        Row: never;
        Insert: { event_type: ImpactEventType; scheme_key?: string | null; district_id?: string | null };
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      impact_summary: {
        Args: Record<PropertyKey, never>;
        Returns: {
          breakdown: 'total' | 'district' | 'scheme';
          event_type: ImpactEventType;
          district_id: string | null;
          scheme_key: string | null;
          events: number;
          first_day: string;
          last_day: string;
        }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
