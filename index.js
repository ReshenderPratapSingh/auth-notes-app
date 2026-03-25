const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();

const notes = [];
const users = [{
  username: "harkirat",
  password: "123123"
}];

app.use(express.json());

app.post("/signup", function(req, res) {
  const username = req.body.username;
  const password = req.body.password;
  const userExists = users.find(user => user.username === username);
  // .find() implementation is similar to .forEach()
  // how??
  // .forEach(item => console.log(item))
  // .find(element => console.log(element))
  // OR
  // .forEach((item, index) => {console.log(item + " " + index)})
  // .find((element) => console.log(element))
  if(userExists) {
    res.status(403).json({
      message: "this username is already taken"
    })
    return;
  }
  users.push({
    username: username,
    password: password
  });

  res.json({
    message: "signup successful!"
  })
})

app.post("/signin", function(req, res) {
  const username = req.body.username;
  const password = req.body.password;
  const userExists = users.find(user => user.username === username && user.password === password);
  if(!userExists) {
    res.status(404).json({
      message: "user not found! signup first"
    });
    return;
  }
  // const token = username + "be723bku9364guwe936963kb"; not a good practice
  const token = jwt.sign({ // jab ye token wala user signin kare to use iss token se related username ki sabhi cheezon ka access dedena
    username: username
  }, "harkirat123") // this second argument is called "secret" and its never exposed in the frontend
// here i'm converting the username into token using this secret
  res.json({
    token: token
  })
})

// create note -> authenticated endpoint
app.post("/notes", function(req, res) {
  // check if they've sent the right header, extract who this user is from the header
  const token = req.headers.token;

  if(!token) {
    res.status(403).send({
      message: "you're not logged in"
    });
    return;
  }
// here i'm converting the token back to username using this secret
  const decode = jwt.verify(token, "harkirat123");
  const username = decode.username;

  if(!username) {
    res.status(403).json({
      message: "malformed token"
    });
    return;
  }

  const note = req.body.note;

  // now our in-mem data base doesn't just store note but also stores 
  // username of the person to whom this note belong
  notes.push({note, username});
  res.json({
    message: "note added!"
  })
});

// get all my notes -> authenticated endpoint
app.get("/notes", function(req, res) {
  const token = req.headers.token;

  if(!token) {
    res.status(403).send({
      message: "you're not logged in"
    });
    return;
  }

  const decode = jwt.verify(token, "harkirat123");
  const username = decode.username;

  if(!username) {
    res.status(403).json({
      message: "malformed token"
    });
    return;
  }

  const userNote = notes.filter(note => note.username === username);
  res.json({
    notes: userNote
  })
});

app.get("/", function(req, res) {
  res.sendFile("/Users/reshendrapratapsingh/100xDev/Live Projects/09-class/notes-app-auth/frontend/index.html")
})
app.get("/signup", function(req, res) {
  res.sendFile("/Users/reshendrapratapsingh/100xDev/Live Projects/09-class/notes-app-auth/frontend/signup.html")
})
app.get("/signin", function(req, res) {
  res.sendFile("/Users/reshendrapratapsingh/100xDev/Live Projects/09-class/notes-app-auth/frontend/signin.html")
})

app.listen(3000);