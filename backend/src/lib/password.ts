import bcrypt from 'bcryptjs';

export const hashPassword = async (password: string, rounds = 12): Promise<string> => {
  return bcrypt.hash(password, rounds);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
