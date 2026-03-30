function auth(req,res,next){

if(req.session.user){
next()
}else{
  // For API routes, return JSON; for page routes, redirect
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ error: "Please login to continue" })
  }
  res.redirect("/login.html")
}

}

module.exports = auth
