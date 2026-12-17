const AUTH_KEYS = ["user", "token", "role"];

const readSessionOrLocal = (key) => {
  const sessionVal = sessionStorage.getItem(key);
  if (sessionVal && sessionVal !== "undefined") {
    return sessionVal;
  }
  const localVal = localStorage.getItem(key);
  if (localVal && localVal !== "undefined") {
    sessionStorage.setItem(key, localVal);
    return localVal;
  }
  return null;
};

export const getStoredToken = () => readSessionOrLocal("token");

export const getStoredRole = () => readSessionOrLocal("role");

export const getStoredUser = () => {
  const raw = readSessionOrLocal("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveStoredAuth = (userData, userToken, userRole) => {
  const serializedUser = JSON.stringify(userData);
  sessionStorage.setItem("user", serializedUser);
  sessionStorage.setItem("token", userToken);
  sessionStorage.setItem("role", userRole);

  localStorage.setItem("user", serializedUser);
  localStorage.setItem("token", userToken);
  localStorage.setItem("role", userRole);
};

export const clearStoredAuth = () => {
  const tabToken = sessionStorage.getItem("token");
  const sharedToken = localStorage.getItem("token");

  AUTH_KEYS.forEach((key) => sessionStorage.removeItem(key));

  if (!tabToken || !sharedToken || tabToken === sharedToken) {
    AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
  }
};
