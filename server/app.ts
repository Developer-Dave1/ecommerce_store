import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import client from './lib/client';
import config from './lib/config';
import adminRoutes from './routes/adminRoutes';
import cartRoutes from './routes/cartRoutes';
import productRoutes from './routes/productsRoutes';
import userRoutes from './routes/userRoutes';

const app = express();
const PgSession = connectPgSimple(session);
const { PORT, HOST } = config;

const isProduction = config.NODE_ENV === "production";

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use(session({
  store: new PgSession({
    pool: client,
    tableName: 'session'
  }),
  secret: config.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60,
    secure: isProduction,
    httpOnly: true,
    sameSite: 'lax'
  }
}));
app.use('/products', productRoutes);
app.use('/admin', adminRoutes);
app.use('/cart', cartRoutes);
app.use('/', userRoutes);
app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.listen(PORT, () => console.log(`🚀 Listening on http://${HOST}:${PORT}`));
