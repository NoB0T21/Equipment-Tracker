export type UserPayload = {
  id: string;
  username: string;
  created_at: Date | string;
  updated_at: Date | string;
};

export type User = {
  id: string;
  username: string;
  created_at: Date | string;
  updated_at: Date | string;
  password: string;
};
