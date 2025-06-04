import jwt from 'jsonwebtoken';
import { config } from '@/config';

const JWT_SECRET = config.jwt.secret;
const JWT_EXPIRES_IN = '7d'; // Token expires in 7 days

interface JwtPayload {
  userId: string;
}

/**
 * Creates a JWT token for a user
 * @param userId - The user's ID
 * @param phoneNumber - The user's phone number
 * @returns The JWT token
 */
export const createToken = (userId: string): string => {
  const payload: JwtPayload = {
    userId
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * Verifies and decodes a JWT token
 * @param token - The JWT token to verify
 * @returns The decoded token payload
 * @throws Error if token is invalid
 */
export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    throw new Error('Invalid token');
  }
};

/**
 * Creates a cookie configuration for storing the JWT token
 * @param token - The JWT token to store
 * @returns Cookie configuration object
 */
export const createAuthCookie = (token: string) => {
  return {
    token,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      path: '/',
    },
  };
};
