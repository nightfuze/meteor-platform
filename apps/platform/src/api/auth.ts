import { userRepository } from "@meteor/db";
import type { User } from "@meteor/types";

export async function getCurrentUser(): Promise<User | null> {
  try {
    return (await userRepository.findOrCreateDefault()) ?? null;
  } catch {
    return null;
  }
}

export async function getCurrentUserId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("В базе данных нет пользователей.");
  }
  return user.id;
}
