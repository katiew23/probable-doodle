import express from "express";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import session from "express-session";
import { engine } from "express-handlebars";
import dayjs from "dayjs";

import { router } from "./routes.js";

const app = express();

// Middleware
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("public"));
app.use(fileUpload());

// Session
app.use(
  session({
    secret: "dogsense_secret_123",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

// Handlebars
app.engine(
  ".hbs",
  engine({
    extname: ".hbs",
    helpers: {
      formatDateTime(dt) {
        return dayjs(dt).format("D MMM YYYY HH:mm");
      },
      json(ctx) {
        return JSON.stringify(ctx);
      },
      length(ctx) {
        return ctx ? ctx.length : 0;
      },
      ifEquals(a, b, options) {
        return a === b ? options.fn(this) : options.inverse(this);
      }
    },
  })
);

app.set("view engine", ".hbs");
app.set("views", "./views");

// Router
app.use("/", router);

// Start Server
const listener = app.listen(process.env.PORT || 4000, () => {
  console.log(`DogSense started on http://localhost:${listener.address().port}`);
});



//https://expressjs.com/en/guide/routing.html
//https://handlebarsjs.com/guide/#custom-helpers
//https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs
//this is like utilities in programming really, whenever we use these helper methods elsewhere we dont have to rewrtie the code
//https://www.tutorialspoint.com/yaml/index.html
//https://www.freecodecamp.org/news/yaml-tutorial-everything-you-need-to-get-started/