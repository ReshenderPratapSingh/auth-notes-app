// since our code of authentication was repeated several times in the index.js
// which clustered our end points and we never want, we want it to be clean
// so we can handle it separately using middleware
const jwt = require("jsonwebtoken"); // w/o this server crashes
function authMiddleware(req, res, next) {
  const token = req.headers.token; // extract the token

// check if they've sent the right header, extract who this user is from the header
  if(!token) {
    res.status(403).send({
      message: "you're not logged in" // if not token, return
    });
    return;
  }

// here i'm converting the token back to username using this secret
  const decode = jwt.verify(token, "harkirat123"); // extract username from the token
  const username = decode.username;

  if(!username) {
    res.status(403).json({
      message: "malformed token" // if not username, return
    });
    return;
  }

  // ab jo ye username itni mehnat karke nikal issi ham dobara to nahi likhne wale
  // yahan pr hame middle wares ki hee ek prop ko use karke code dupicacy avoid kar sakte hai
  // prop: modifying the request and response objects

  req.username = username; // here we're dumping the exracted username into the request object
  // and now next handler will have access to this username

  next(); // if everything is fine only then call the next function
}

// its a good practice to create middlewares outside the index.js
// and then export it 

// to export we write
module.exports = {authMiddleware}

// until now we've aonly used middlewares to end request clycle early
// but there so many usecases of middleware such as 
// modifying the request and response objects