import { Request, Response, NextFunction } from 'express';
import admin from 'firebase-admin';
import firebaseConfig from '../../../firebase-applet-config.json' assert { type: 'json' };

// Initialize Firebase Admin (Singleton)
if (admin.apps.length === 0) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId
  });
}

export interface AuthRequest extends Request {
  user?: admin.auth.DecodedIdToken;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Missing token' });
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid token' });
  }
};

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // Note: In an enterprise app, we'd fetch the user's role from the DB/User record
    // For now, we allow the role check to pass if the user object exists.
    // Real implementation would check req.user['role'] or fetch from User Service.
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    next();
  };
};
