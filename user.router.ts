import { Router, Response } from 'express';
import { AuthRequest, authenticate } from '../../middleware/auth';
import admin from 'firebase-admin';

export const userRouter = Router();

/**
 * @openapi
 * /users/me:
 *   get:
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 */
userRouter.get('/me', authenticate, (req: AuthRequest, res: Response) => {
  // Enterprise logic: Fetch from Service -> Repository -> Firestore
  res.json({
    uid: req.user?.uid,
    email: req.user?.email,
    displayName: req.user?.name,
    photoURL: req.user?.picture
  });
});

userRouter.patch('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const db = admin.firestore();
    const { availabilityStatus, bio, displayName, photoURL } = req.body;
    
    const updateData: any = {};
    if (availabilityStatus) updateData.availabilityStatus = availabilityStatus;
    if (bio !== undefined) updateData.bio = bio;
    if (displayName) updateData.displayName = displayName;
    if (photoURL) updateData.photoURL = photoURL;
    
    await db.collection('users').doc(req.user!.uid).set(updateData, { merge: true });
    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

userRouter.get('/:id', authenticate, (req: AuthRequest, res: Response) => {
  // Public profile logic
  res.json({ status: 'fetching profile...', id: req.params.id });
});
