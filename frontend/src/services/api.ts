import { supabase } from "./supabase";
import type {
  Board,
  BoardWithDetails,
  Card,
  CreateCardPayload,
  MoveCardPayload,
  MoveCardResponse,
} from "../types";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL !== undefined
    ? import.meta.env.VITE_API_URL
    : import.meta.env.DEV
      ? "http://localhost:5000"
      : ""
).replace(/\/+$/, "");

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function getAccessToken(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (error || !token) {
    throw new ApiError(401, "Your session has expired. Please log in again.");
  }

  return token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    body = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const errorMessage =
      body &&
      typeof body === "object" &&
      "error" in body &&
      typeof (body as { error?: unknown }).error === "string"
        ? (body as { error: string }).error
        : "Something went wrong. Please try again.";
    throw new ApiError(response.status, errorMessage);
  }

  return body as T;
}

export async function fetchBoards(): Promise<Board[]> {
  const data = await request<{ boards: Board[] }>("/api/boards");
  return data.boards;
}

export async function createBoard(title: string): Promise<Board> {
  const data = await request<{ board: Board }>("/api/boards", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
  return data.board;
}

export async function fetchBoardById(
  boardId: string,
): Promise<BoardWithDetails> {
  const data = await request<{ board: BoardWithDetails }>(
    `/api/boards/${encodeURIComponent(boardId)}`,
  );
  return data.board;
}

export async function renameBoard(
  boardId: string,
  title: string,
): Promise<Board> {
  const data = await request<{ board: Board }>(
    `/api/boards/${encodeURIComponent(boardId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ title }),
    },
  );
  return data.board;
}

export async function deleteBoard(boardId: string): Promise<void> {
  await request<{ deleted: boolean }>(
    `/api/boards/${encodeURIComponent(boardId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function createCard(
  boardId: string,
  payload: CreateCardPayload,
): Promise<Card> {
  const data = await request<{ card: Card }>(
    `/api/boards/${encodeURIComponent(boardId)}/cards`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.card;
}

export async function moveCard(
  cardId: string,
  payload: MoveCardPayload,
): Promise<MoveCardResponse> {
  return request<MoveCardResponse>(
    `/api/cards/${encodeURIComponent(cardId)}/move`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}
