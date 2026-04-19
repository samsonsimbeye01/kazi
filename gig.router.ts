import { Router, Response } from 'express';
import { AuthRequest, authenticate } from '../../middleware/auth';
import admin from 'firebase-admin';

export const gigRouter = Router();
const db = admin.firestore();

/**
 * @openapi
 * /gigs:
 *   get:
 *     summary: List all active gigs
 *     responses:
 *       200:
 *         description: A list of gigs
 */
gigRouter.get('/', async (req, res) => {
  try {
    const snap = await db.collection('gigs').orderBy('createdAt', 'desc').limit(50).get();
    const gigs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(gigs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch gigs' });
  }
});

/**
 * @openapi
 * /gigs:
 *   post:
 *     summary: Create a new gig deployment
 *     security:
 *       - bearerAuth: []
 */
gigRouter.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const gigData = {
      ...req.body,
      clientId: req.user?.uid,
      status: 'open',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      applicationsCount: 0
    };
    
    const docRef = await db.collection('gigs').add(gigData);
    res.status(201).json({ id: docRef.id, ...gigData });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create gig' });
  }
});

/**
 * @openapi
 * /gigs/:id/apply:
 *   post:
 *     summary: Apply for a gig
 */
gigRouter.post('/:id/apply', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { proposedBudget, coverLetter } = req.body;
    const gigDoc = await db.collection('gigs').doc(req.params.id).get();
    
    if (!gigDoc.exists) return res.status(404).json({ error: 'Gig not found' });
    const gig = gigDoc.data();

    const applicationData = {
      gigId: req.params.id,
      workerUid: req.user!.uid,
      workerName: req.user!.name || 'Worker',
      workerPhoto: req.user!.picture || '',
      proposedBudget,
      coverLetter,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection('applications').add(applicationData);
    await db.collection('gigs').doc(req.params.id).update({
      applicationsCount: admin.firestore.FieldValue.increment(1)
    });

    // Send notification to client
    await db.collection('notifications').add({
      userUid: gig?.clientUid,
      title: 'New Gig Application',
      desc: `${req.user!.name} has applied for your gig: ${gig?.title}`,
      type: 'application',
      gigId: req.params.id,
      read: false,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ success: true, message: 'Application submitted' });
  } catch (error) {
    res.status(500).json({ error: 'Application failed' });
  }
});

/**
 * @openapi
 * /gigs/:id/applications:
 *   get:
 *     summary: List applications for a specific gig with filtering and sorting
 */
gigRouter.get('/:id/applications', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { status, sortBy, order } = req.query;
    let query: admin.firestore.Query = db.collection('applications').where('gigId', '==', req.params.id);

    if (status) {
      query = query.where('status', '==', status);
    }

    if (sortBy === 'proposedBudget') {
      query = query.orderBy('proposedBudget', order === 'desc' ? 'desc' : 'asc');
    } else if (sortBy === 'workerRating') {
      query = query.orderBy('workerRating', order === 'desc' ? 'desc' : 'asc');
    } else {
      query = query.orderBy('createdAt', 'desc');
    }

    const snap = await query.get();
    const apps = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(apps);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

gigRouter.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    await db.collection('gigs').doc(req.params.id).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    res.json({ success: true, status });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});
