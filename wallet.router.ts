import { Router, Response } from 'express';
import { AuthRequest, authenticate } from '../../middleware/auth';
import admin from 'firebase-admin';

export const walletRouter = Router();
const db = admin.firestore();

walletRouter.get('/balance', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const docSnap = await db.collection('users').doc(req.user!.uid).get();
    const data = docSnap.data();
    res.json({
      walletBalance: data?.walletBalance || 0,
      escrowBalance: data?.escrowBalance || 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch balance' });
  }
});

walletRouter.post('/deposit', authenticate, async (req: AuthRequest, res: Response) => {
  const { amount } = req.body;
  try {
    await db.collection('users').doc(req.user!.uid).update({
      walletBalance: admin.firestore.FieldValue.increment(amount)
    });
    
    await db.collection('users').doc(req.user!.uid).collection('transactions').add({
      userUid: req.user!.uid,
      amount,
      type: 'in',
      description: 'Manual Deposit',
      status: 'completed',
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ success: true, amount });
  } catch (error) {
    res.status(500).json({ error: 'Deposit failed' });
  }
});

walletRouter.get('/transactions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const snap = await db.collection('users').doc(req.user!.uid).collection('transactions')
      .orderBy('timestamp', 'desc')
      .limit(50)
      .get();
      
    const txs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(txs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});
