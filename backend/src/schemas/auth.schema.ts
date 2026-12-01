import { z } from 'zod';

export const registerSchema = z.object({
  nombre: z.string().min(1),
  apellido: z.string().optional(),
  email: z.string().email().transform(value => value.trim().toLowerCase()),
  telefono: z.string().optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres')
});

export const loginSchema = z.object({
  email: z.string().email().transform(value => value.trim().toLowerCase()),
  password: z.string().min(1)
});
