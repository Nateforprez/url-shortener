require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const dns = require('dns'); 

// Basic Configuration
const port = process.env.PORT || 3000;

const bodyParser = require("body-parser"); 
app.use(bodyParser.urlencoded({extended: false})); 

let urlSet = []; 
let id = 0; 

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});

app.post("/api/shorturl", (req, res) => {
  console.log(req.body); 
  let hostName; 

  const httpRegex = /^https?:\/\//i;
  if (!httpRegex.test(req.body.url)) {
    return res.json({ error: 'invalid url' });
  }

  try {
    const urlObject = new URL(req.body.url); 
    hostName = urlObject.hostname; 
  } catch (err) {
    res.json({ "error" : 'invalid url' }); 
  }

  dns.lookup(hostName, (err) => {
    if (err) 
      res.json({ "error" : 'invalid url' }); 
  }); 
  id++; 
  urlSet.push({id: id, url: req.body.url}); 
  
  res.json({"original_url": req.body.url, "short_url": id}); 
}); 

app.get("/api/shorturl/:id", (req, res) => {
  const urlObj = urlSet.find(a => a.id === Number(req.params.id)); 
  if (urlObj) 
    res.redirect(urlObj.url); 
  else 
    res.json({"error" : "No short URL found for the given input"}); 
  
}); 