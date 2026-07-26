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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      attendance_types: {
        Row: {
          affects_strength: boolean
          color: string
          created_at: string
          id: string
          name: string
          parent_id: string | null
          sort_order: number
        }
        Insert: {
          affects_strength?: boolean
          color?: string
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          sort_order?: number
        }
        Update: {
          affects_strength?: boolean
          color?: string
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "attendance_types_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "attendance_types"
            referencedColumns: ["id"]
          },
        ]
      }
      barracks: {
        Row: {
          broken_beds: number
          broken_lockers: number
          capacity: number
          created_at: string
          id: string
          name: string
          sub_unit_id: string
        }
        Insert: {
          broken_beds?: number
          broken_lockers?: number
          capacity?: number
          created_at?: string
          id?: string
          name: string
          sub_unit_id: string
        }
        Update: {
          broken_beds?: number
          broken_lockers?: number
          capacity?: number
          created_at?: string
          id?: string
          name?: string
          sub_unit_id?: string
        }
        Relationships: []
      }
      bathrooms: {
        Row: {
          created_at: string
          id: string
          name: string
          sinks_broken: number
          sinks_total: number
          sub_unit_id: string
          toilets_broken: number
          toilets_total: number
          urinals_broken: number
          urinals_total: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sinks_broken?: number
          sinks_total?: number
          sub_unit_id: string
          toilets_broken?: number
          toilets_total?: number
          urinals_broken?: number
          urinals_total?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sinks_broken?: number
          sinks_total?: number
          sub_unit_id?: string
          toilets_broken?: number
          toilets_total?: number
          urinals_broken?: number
          urinals_total?: number
        }
        Relationships: []
      }
      blood_donation_records: {
        Row: {
          created_at: string
          date: string
          id: string
          notes: string | null
          soldier_ids: string[]
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          notes?: string | null
          soldier_ids?: string[]
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          soldier_ids?: string[]
        }
        Relationships: []
      }
      custom_broken_items: {
        Row: {
          broken: number
          created_at: string
          id: string
          name: string
          sub_unit_id: string
          total: number
        }
        Insert: {
          broken?: number
          created_at?: string
          id?: string
          name: string
          sub_unit_id: string
          total?: number
        }
        Update: {
          broken?: number
          created_at?: string
          id?: string
          name?: string
          sub_unit_id?: string
          total?: number
        }
        Relationships: []
      }
      dismissal_records: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          reason: string
          result: string | null
          result_date: string | null
          scheduled_date: string
          soldier_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          reason?: string
          result?: string | null
          result_date?: string | null
          scheduled_date: string
          soldier_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          reason?: string
          result?: string | null
          result_date?: string | null
          scheduled_date?: string
          soldier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dismissal_records_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      fitness_tests: {
        Row: {
          created_at: string
          date: string
          id: string
          modified_push_ups: number
          modified_push_ups_percent: number | null
          notes: string | null
          overall_percent: number | null
          pull_ups: number
          pull_ups_percent: number | null
          push_ups: number
          push_ups_percent: number | null
          run_percent: number | null
          run_time_seconds: number
          sit_ups: number
          sit_ups_percent: number | null
          soldier_id: string
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          modified_push_ups?: number
          modified_push_ups_percent?: number | null
          notes?: string | null
          overall_percent?: number | null
          pull_ups?: number
          pull_ups_percent?: number | null
          push_ups?: number
          push_ups_percent?: number | null
          run_percent?: number | null
          run_time_seconds?: number
          sit_ups?: number
          sit_ups_percent?: number | null
          soldier_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          modified_push_ups?: number
          modified_push_ups_percent?: number | null
          notes?: string | null
          overall_percent?: number | null
          pull_ups?: number
          pull_ups_percent?: number | null
          push_ups?: number
          push_ups_percent?: number | null
          run_percent?: number | null
          run_time_seconds?: number
          sit_ups?: number
          sit_ups_percent?: number | null
          soldier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fitness_tests_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      literacy_courses: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      literacy_enrollments: {
        Row: {
          course_id: string
          enrolled_at: string
          id: string
          reading_level: string
          reading_writing_level: string
          soldier_id: string
          status: string
          writing_level: string
        }
        Insert: {
          course_id: string
          enrolled_at?: string
          id?: string
          reading_level?: string
          reading_writing_level?: string
          soldier_id: string
          status?: string
          writing_level?: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          id?: string
          reading_level?: string
          reading_writing_level?: string
          soldier_id?: string
          status?: string
          writing_level?: string
        }
        Relationships: [
          {
            foreignKeyName: "literacy_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "literacy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "literacy_enrollments_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      literacy_progress: {
        Row: {
          created_at: string
          date: string
          enrollment_id: string
          id: string
          max_score: number
          notes: string | null
          score: number
          step: string
        }
        Insert: {
          created_at?: string
          date: string
          enrollment_id: string
          id?: string
          max_score?: number
          notes?: string | null
          score?: number
          step?: string
        }
        Update: {
          created_at?: string
          date?: string
          enrollment_id?: string
          id?: string
          max_score?: number
          notes?: string | null
          score?: number
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "literacy_progress_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "literacy_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_settings: {
        Row: {
          id: string
          items: Json
          key: string
        }
        Insert: {
          id?: string
          items?: Json
          key: string
        }
        Update: {
          id?: string
          items?: Json
          key?: string
        }
        Relationships: []
      }
      medical_visits: {
        Row: {
          clinic: string
          created_at: string
          date: string
          diagnosis: string
          hospital: string | null
          id: string
          medical_status: string | null
          notes: string | null
          procedure: string | null
          referred_to: string | null
          soldier_id: string
          treatment: string
        }
        Insert: {
          clinic: string
          created_at?: string
          date: string
          diagnosis?: string
          hospital?: string | null
          id?: string
          medical_status?: string | null
          notes?: string | null
          procedure?: string | null
          referred_to?: string | null
          soldier_id: string
          treatment?: string
        }
        Update: {
          clinic?: string
          created_at?: string
          date?: string
          diagnosis?: string
          hospital?: string | null
          id?: string
          medical_status?: string | null
          notes?: string | null
          procedure?: string | null
          referred_to?: string | null
          soldier_id?: string
          treatment?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_visits_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      phases: {
        Row: {
          created_at: string
          ended_at: string | null
          expected_count: number
          id: string
          name: string
          selection_tested_count: number
          status: string
          year: string
        }
        Insert: {
          created_at?: string
          ended_at?: string | null
          expected_count?: number
          id?: string
          name: string
          selection_tested_count?: number
          status?: string
          year: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          expected_count?: number
          id?: string
          name?: string
          selection_tested_count?: number
          status?: string
          year?: string
        }
        Relationships: []
      }
      punishment_records: {
        Row: {
          created_at: string
          date: string
          id: string
          notes: string | null
          punishment_type: string
          reason: string
          soldier_id: string
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          notes?: string | null
          punishment_type?: string
          reason?: string
          soldier_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          punishment_type?: string
          reason?: string
          soldier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "punishment_records_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      punishment_types: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      security_records: {
        Row: {
          id: string
          notes: string
          soldier_id: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          notes?: string
          soldier_id: string
          status: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          notes?: string
          soldier_id?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_records_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: true
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      serum_records: {
        Row: {
          created_at: string
          date: string
          id: string
          notes: string | null
          serum_type: string
          soldier_ids: string[]
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          notes?: string | null
          serum_type: string
          soldier_ids?: string[]
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          serum_type?: string
          soldier_ids?: string[]
        }
        Relationships: []
      }
      shooting_tests: {
        Row: {
          created_at: string
          date: string
          id: string
          notes: string | null
          score: number
          shooting_type_id: string
          soldier_id: string
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          notes?: string | null
          score?: number
          shooting_type_id: string
          soldier_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          score?: number
          shooting_type_id?: string
          soldier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shooting_tests_shooting_type_id_fkey"
            columns: ["shooting_type_id"]
            isOneToOne: false
            referencedRelation: "shooting_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shooting_tests_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
        ]
      }
      shooting_types: {
        Row: {
          created_at: string
          id: string
          is_training_authority: boolean
          max_score: number
          name: string
          score_ranges: Json
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_training_authority?: boolean
          max_score?: number
          name: string
          score_ranges?: Json
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_training_authority?: boolean
          max_score?: number
          name?: string
          score_ranges?: Json
          sort_order?: number
        }
        Relationships: []
      }
      site_content: {
        Row: {
          content: Json
          id: number
        }
        Insert: {
          content?: Json
          id?: number
        }
        Update: {
          content?: Json
          id?: number
        }
        Relationships: []
      }
      site_images: {
        Row: {
          id: number
          images: Json
        }
        Insert: {
          id?: number
          images?: Json
        }
        Update: {
          id?: number
          images?: Json
        }
        Relationships: []
      }
      social_status_types: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      soldier_social_records: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          id: string
          notes: string
          soldier_id: string
          status_type_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          notes?: string
          soldier_id: string
          status_type_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          notes?: string
          soldier_id?: string
          status_type_id?: string
        }
        Relationships: []
      }
      soldiers: {
        Row: {
          arrival_date: string | null
          attendance: string | null
          barracks_id: string | null
          created_at: string
          economic_status: string | null
          governorate: string
          id: string
          marital_status: string
          military_number: string
          name: string
          phase_id: string | null
          registry_number: string
          religion: string
          secondary_attendance: string
          specialization: string
          sub_unit_id: string | null
          transfer_date: string | null
          transfer_unit: string | null
          unit_id: string | null
          weapon: string
        }
        Insert: {
          arrival_date?: string | null
          attendance?: string | null
          barracks_id?: string | null
          created_at?: string
          economic_status?: string | null
          governorate?: string
          id?: string
          marital_status?: string
          military_number: string
          name: string
          phase_id?: string | null
          registry_number?: string
          religion?: string
          secondary_attendance?: string
          specialization?: string
          sub_unit_id?: string | null
          transfer_date?: string | null
          transfer_unit?: string | null
          unit_id?: string | null
          weapon?: string
        }
        Update: {
          arrival_date?: string | null
          attendance?: string | null
          barracks_id?: string | null
          created_at?: string
          economic_status?: string | null
          governorate?: string
          id?: string
          marital_status?: string
          military_number?: string
          name?: string
          phase_id?: string | null
          registry_number?: string
          religion?: string
          secondary_attendance?: string
          specialization?: string
          sub_unit_id?: string | null
          transfer_date?: string | null
          transfer_unit?: string | null
          unit_id?: string | null
          weapon?: string
        }
        Relationships: [
          {
            foreignKeyName: "soldiers_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "soldiers_sub_unit_id_fkey"
            columns: ["sub_unit_id"]
            isOneToOne: false
            referencedRelation: "sub_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "soldiers_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      specializations: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      sub_units: {
        Row: {
          commander: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          type: string
          unit_id: string
        }
        Insert: {
          commander?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          type?: string
          unit_id: string
        }
        Update: {
          commander?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          type?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sub_units_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_distributions: {
        Row: {
          created_at: string
          distributed: boolean
          distributed_at: string | null
          id: string
          notes: string | null
          soldier_id: string
          supply_item_id: string
        }
        Insert: {
          created_at?: string
          distributed?: boolean
          distributed_at?: string | null
          id?: string
          notes?: string | null
          soldier_id: string
          supply_item_id: string
        }
        Update: {
          created_at?: string
          distributed?: boolean
          distributed_at?: string | null
          id?: string
          notes?: string | null
          soldier_id?: string
          supply_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supply_distributions_soldier_id_fkey"
            columns: ["soldier_id"]
            isOneToOne: false
            referencedRelation: "soldiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supply_distributions_supply_item_id_fkey"
            columns: ["supply_item_id"]
            isOneToOne: false
            referencedRelation: "supply_items"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_items: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      system_users: {
        Row: {
          id: string
          label: string
          password: string
          role: string
        }
        Insert: {
          id: string
          label: string
          password: string
          role: string
        }
        Update: {
          id?: string
          label?: string
          password?: string
          role?: string
        }
        Relationships: []
      }
      theme_colors: {
        Row: {
          colors: Json
          id: number
        }
        Insert: {
          colors?: Json
          id?: number
        }
        Update: {
          colors?: Json
          id?: number
        }
        Relationships: []
      }
      transfer_units: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      unit_users: {
        Row: {
          id: string
          label: string
          password: string
          role: string
          unit_id: string
        }
        Insert: {
          id: string
          label: string
          password: string
          role?: string
          unit_id: string
        }
        Update: {
          id?: string
          label?: string
          password?: string
          role?: string
          unit_id?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          commander: string | null
          created_at: string
          description: string | null
          id: string
          name: string
        }
        Insert: {
          commander?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          commander?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      user_theme_preferences: {
        Row: {
          colors: Json | null
          design_tokens: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          colors?: Json | null
          design_tokens?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          colors?: Json | null
          design_tokens?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weapons: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bulk_update_attendance: {
        Args: { p_attendance: string; p_soldier_ids: string[] }
        Returns: Json
      }
      bulk_update_soldiers:
        | {
            Args: {
              p_attendance?: string
              p_barracks_id?: string
              p_economic_status?: string
              p_soldier_ids: string[]
              p_sub_unit_id?: string
              p_unit_id?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_attendance?: string
              p_barracks_id?: string
              p_economic_status?: string
              p_secondary_attendance?: string
              p_soldier_ids: string[]
              p_sub_unit_id?: string
              p_unit_id?: string
            }
            Returns: Json
          }
      change_user_password: {
        Args: { p_current: string; p_new: string; p_user_id: string }
        Returns: boolean
      }
      create_phase_if_allowed: {
        Args: { p_expected_count?: number; p_name: string; p_year: string }
        Returns: Json
      }
      delete_phase_cascade: { Args: { p_phase_id: string }; Returns: Json }
      manage_system_user: {
        Args: {
          p_action: string
          p_id: string
          p_label?: string
          p_password?: string
          p_role?: string
        }
        Returns: Json
      }
      manage_unit_user: {
        Args: {
          p_action: string
          p_id: string
          p_label?: string
          p_password?: string
          p_role?: string
          p_unit_id?: string
        }
        Returns: Json
      }
      validate_add_soldier:
        | {
            Args: {
              p_attendance?: string
              p_barracks_id?: string
              p_economic_status?: string
              p_governorate?: string
              p_marital_status?: string
              p_military_number: string
              p_name: string
              p_phase_id?: string
              p_registry_number?: string
              p_religion?: string
              p_sub_unit_id?: string
              p_unit_id?: string
              p_weapon?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_attendance?: string
              p_barracks_id?: string
              p_economic_status?: string
              p_governorate?: string
              p_marital_status?: string
              p_military_number: string
              p_name: string
              p_phase_id?: string
              p_registry_number?: string
              p_religion?: string
              p_specialization?: string
              p_sub_unit_id?: string
              p_unit_id?: string
              p_weapon?: string
            }
            Returns: Json
          }
      verify_login: {
        Args: { p_id: string; p_password: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
