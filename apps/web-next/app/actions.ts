"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "./api";

const json = { "Content-Type": "application/json" };

export async function createBoard(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  await apiFetch("/boards", { method: "POST", headers: json, body: JSON.stringify({ title }) });
  revalidatePath("/");
}

export async function deleteBoard(formData: FormData) {
  await apiFetch(`/boards/${Number(formData.get("id"))}`, { method: "DELETE" });
  revalidatePath("/");
}

export async function addTask(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  await apiFetch(`/boards/${Number(formData.get("boardId"))}/tasks`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ title }),
  });
  revalidatePath("/");
}

export async function toggleTask(formData: FormData) {
  await apiFetch(`/tasks/${Number(formData.get("id"))}`, {
    method: "PATCH",
    headers: json,
    body: JSON.stringify({ done: formData.get("done") !== "true" }),
  });
  revalidatePath("/");
}

export async function deleteTask(formData: FormData) {
  await apiFetch(`/tasks/${Number(formData.get("id"))}`, { method: "DELETE" });
  revalidatePath("/");
}
