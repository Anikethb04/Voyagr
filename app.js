if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError.js');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

// Prefer an Atlas DB URL from env, but fall back to local MongoDB for development
const configuredDbUrl = process.env.ATLASDB_URL || 'mongodb://127.0.0.1:27017/Wanderlust';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '/views'));
app.engine('ejs', ejsMate);
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// We'll initialize sessions, passport and routes after DB connection
async function startApp() {
  let usedDbUrl = configuredDbUrl;
  let memoryServer;

  try {
    await mongoose.connect(usedDbUrl, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB:', usedDbUrl);
  } catch (err) {
    console.error('Failed to connect to MongoDB at', usedDbUrl);
    console.error(err);
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Falling back to in-memory MongoDB for development.');
      // Start an in-memory MongoDB for development so the app can run without local MongoDB or Atlas
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      usedDbUrl = memoryServer.getUri();
      await mongoose.connect(usedDbUrl);
      console.log('Connected to in-memory MongoDB at', usedDbUrl);
    } else {
      console.error('Exiting because DB connection failed in production.');
      process.exit(1);
    }
  }

  // Session store depends on an available MongoDB URL
  const store = MongoStore.create({
    mongoUrl: usedDbUrl,
    crypto: {
      secret: process.env.SECRET || 'thisshouldbeabettersecret',
    },
    touchAfter: 24 * 3600,
  });

  store.on('error', (err) => {
    console.error('SESSION STORE ERROR', err);
  });

  const sessionOptions = {
    store: store,
    secret: process.env.SECRET || 'thisshouldbeabettersecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  };

  app.use(session(sessionOptions));
  app.use(flash());

  app.use(passport.initialize());
  app.use(passport.session());
  passport.use(new LocalStrategy(User.authenticate()));
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());

  app.use((req, res, next) => {
    res.locals.success = req.flash('success') || [];
    res.locals.error = req.flash('error') || [];
    res.locals.currUser = req.user;
    next();
  });

  // Routes
  app.use('/listings', listingRouter);
  app.use('/listings/:id/reviews', reviewRouter);
  app.use('/', userRouter);

  // 404 handler
  app.all(/.*/, (req, res, next) => {
    next(new ExpressError(404, 'Page Not Found!'));
  });

  // Error handler
  app.use((err, req, res, next) => {
    let { statusCode = 500, message = 'Something went wrong' } = err;
    res.status(statusCode).render('listings/error.ejs', { message });
  });

  // Start server
  app.listen(8080, () => {
    console.log('server is listening to port 8080');
  });
}

startApp();