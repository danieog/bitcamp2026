// Simple in-memory session — persists while the app is running.
// Resets on full app restart, which is fine for a hackathon demo.

let _userId: number | null = null;
let _userName: string = "Me";

export function setSession(userId: number, name: string): void {
  _userId = userId;
  _userName = name;
}

export function getSession(): { userId: number | null; name: string } {
  return { userId: _userId, name: _userName };
}

export function hasSession(): boolean {
  return _userId !== null;
}

export function clearSession(): void {
  _userId = null;
  _userName = "Me";
}
