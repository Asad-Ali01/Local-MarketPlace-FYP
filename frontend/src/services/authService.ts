
import { store } from "@/app/store";
import { baseURL } from "@/config/env";
import { registerUser } from "@/features/auth/authSlice";
import type { IUser } from "@/types/global.types";

interface IRefreshTokenResponse {
  data: {
    user: IUser;
    accessToken: string;
  };
}

export const refreshAccessToken = async () => {
  const response = await fetch(`${baseURL}/auth/refresh-token`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to refresh access token");
  }

  const data = (await response.json()) as IRefreshTokenResponse;

  if (!data?.data?.accessToken || !data?.data?.user) {
    throw new Error("Invalid refresh token response");
  }

  store.dispatch(
    registerUser({
      user: data.data.user,
      accessToken: data.data.accessToken,
    })
  );

  return data;
};
