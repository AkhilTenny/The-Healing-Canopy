require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
const trackVisitor = require('./middleware/trackVisitor')
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var adminRouter = require('./routes/admin');
var productsRouter = require('./routes/products');
var authRouter = require("./routes/auth");

let connectDB = require('./config/dbConnection')

connectDB();

const session = require('express-session')
const sessionPassword = process.env.SESSION_SECRET || process.env.EXPRESS_SESSION;

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

//visitor tracking
app.use(trackVisitor);

app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/uploads/productImageDir', express.static(path.join(__dirname, 'uploads', 'productImageDir')));

app.use(cors());

console.log("env:", sessionPassword)
app.use(session({
  secret: sessionPassword,
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}))

app.use('/', indexRouter);
app.use('/api/users', usersRouter);
app.use('/api/admin', adminRouter);
app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
