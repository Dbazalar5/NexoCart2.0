import passport from "passport";

export function authenticate(req, res, next) {
  passport.authenticate("current", { session: false }, (error, user) => {
    if (error) return next(error);
    if (!user) return res.status(401).json({ status: "error", message: "Autenticación requerida" });
    req.user = user; next();
  })(req, res, next);
}

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ status: "error", message: "Autenticación requerida" });
  if (!roles.includes(req.user.role)) return res.status(403).json({ status: "error", message: "No tenés permisos para esta acción" });
  next();
};
