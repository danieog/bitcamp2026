// Simple in-memory session — persists while the app is running.
// Resets on full app restart, which is fine for a hackathon demo.

let _userId: number | null = null;
let _userName: string = "Me";
let _userUsername: string = "";

export function setSession(userId: number, name: string, username: string = ""): void {
  _userId = userId;
  _userName = name;
  _userUsername = username;
}

export function getSession(): { userId: number | null; name: string; username: string } {
  return { userId: _userId, name: _userName, username: _userUsername };
}

export function hasSession(): boolean {
  return _userId !== null;
}

export function clearSession(): void {
  _userId = null;
  _userName = "Me";
  _userUsername = "";
}
