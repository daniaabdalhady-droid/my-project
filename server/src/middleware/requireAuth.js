export function requireAuth(req, res, next) {
  if (!req.session?.user?.id) {
    return res.status(401).json({ message: 'Please log in to perform this action.' });
  }
  next();
}
