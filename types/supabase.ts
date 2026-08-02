/**
 * Supabase Database type stubs.
 *
 * After setting up your Supabase project you can generate the full type-safe
 * version with:
 *   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/supabase.ts
 *
 * For now these minimal stubs keep TypeScript happy.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null

          last_login: string | null
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['users']['Row']>
        Update: Partial<Database['public']['Tables']['users']['Row']>
        Relationships: any[]
      }
      puzzles: {
        Row: {
          id: string
          game_type: string
          difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
          puzzle_data: Json
          solution: Json
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['puzzles']['Row']>
        Update: Partial<Database['public']['Tables']['puzzles']['Row']>
        Relationships: any[]
      }
      game_sessions: {
        Row: {
          id: string
          user_id: string
          game_type: string
          difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
          current_state: Json
          time_elapsed: number
          is_completed: boolean
          personal_best: number | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['game_sessions']['Row']>
        Update: Partial<Database['public']['Tables']['game_sessions']['Row']>
        Relationships: any[]
      }
      pvp_matches: {
        Row: {
          id: string
          player_1: string
          player_2: string | null
          match_type: 'custom'
          game_type: string
          difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
          room_code: string | null
          status: 'waiting' | 'playing' | 'finished' | 'draw'
          winner_id: string | null
          round_scores: Json
          board_state: Json | null
          started_at: string | null
          created_at: string
          finished_at: string | null
        }
        Insert: Partial<Database['public']['Tables']['pvp_matches']['Row']>
        Update: Partial<Database['public']['Tables']['pvp_matches']['Row']>
        Relationships: any[]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
