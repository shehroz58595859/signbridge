export function isLoggedIn() {
  const token =
    localStorage.getItem("access") ||
    sessionStorage.getItem("access");

  return !!token;
}

export function logout() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");

  sessionStorage.removeItem("access");
  sessionStorage.removeItem("refresh");
}