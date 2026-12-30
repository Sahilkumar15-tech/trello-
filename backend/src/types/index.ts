import type { SupabaseClient } from "@supabase/supabase-js";

export type Board = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
};

export type BoardList = {
  id: string;
  board_id: string;
  title: string;
  position: number;
};

export type Card = {
  id: string;
  board_id: string;
  list_id: string;
  title: string;
  description: string | null;
  position: number;
  created_at: string;
};

export type BoardWithDetails = Board & {
  lists: BoardList[];
  cards: Card[];
};

export type MoveCardResult = {
  cards: Card[];
  rebalanced: boolean;
};

export type Database = {
  public: {
    Tables: {
      boards: {
        Row: Board;
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      lists: {
        Row: BoardList;
        Insert: {
          id?: string;
          board_id: string;
          title: string;
          position: number;
        };
        Update: {
          id?: string;
          board_id?: string;
          title?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lists_board_id_fkey";
            columns: ["board_id"];
            isOneToOne: false;
            referencedRelation: "boards";
            referencedColumns: ["id"];
          },
        ];
      };
      cards: {
        Row: Card;
        Insert: {
          id?: string;
          board_id: string;
          list_id: string;
          title: string;
          description?: string | null;
          position: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          list_id?: string;
          title?: string;
          description?: string | null;
          position?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cards_list_board_fkey";
            columns: ["list_id", "board_id"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["id", "board_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type TypedSupabaseClient = SupabaseClient<Database>;

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      supabase?: TypedSupabaseClient;
    }
  }
}
