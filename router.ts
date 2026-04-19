import { Router } from 'express';
import { userRouter } from './modules/users/user.router';
import { gigRouter } from './modules/gigs/gig.router';
import { walletRouter } from './modules/wallet/wallet.router';

export const apiRouter = Router();

apiRouter.use('/users', userRouter);
apiRouter.use('/gigs', gigRouter);
apiRouter.use('/wallet', walletRouter);

apiRouter.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});
