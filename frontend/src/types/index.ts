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

export type MoveCardResponse = {
  cards: Card[];
  rebalanced: boolean;
};

export type CreateCardPayload = {
  list_id: string;
  title: string;
  description?: string | null;
};

export type MoveCardPayload = {
  list_id: string;
  target_index: number;
};
