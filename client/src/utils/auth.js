export const APP_ROLES = ["STUDENT", "COMPANY", "FACULTY", "ADMIN"];

export const getStoredAuth = () => {
  const token = localStorage.getItem("token");
  const savedUser = localStorage.getItem("user");

  if (!token || !savedUser) {
    return { token: null, user: null };
  }

  try {
    const user = JSON.parse(savedUser);

    if (!user?.role) {
      return { token: null, user: null };
    }

    return { token, user };
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return { token: null, user: null };
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
