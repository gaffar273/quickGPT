import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import connectDB from './config/db.js';
import userRouter from './routes/userRoutes.js';
import chatRouter from './routes/chatRoutes.js';
import messageRouter from './routes/messageRoute.js';
import creditRouter from './routes/creditsRoutes.js';
import { stripeWebhook } from './controllers/webhook.js';

const app = express();

//connection  db
await connectDB()

//stripe webhook

app.post('/api/stripe',express.raw({type:'application/json'}),stripeWebhook)

const PORT =  process.env.PORT || 5000;

//middlewares
app.use(cors());
app.use(express.json());


//routes
app.get('/', (req, res) => {
  res.send('Server is LIVE');
});

app.use('/api/user',userRouter)
app.use('/api/chat',chatRouter)
app.use('/api/message',messageRouter)
app.use('/api/credit',creditRouter)

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
