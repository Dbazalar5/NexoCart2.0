import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JwtStrategy } from "passport-jwt";

const cookieExtractor = (req) => req?.cookies?.eventhub_token || null;

export function configurePassport(passport, sessionService, jwtSecret) {
  passport.use("register", new LocalStrategy({ usernameField: "email", passwordField: "password", passReqToCallback: true }, async (req, email, password, done) => {
    try { done(null, await sessionService.register({ ...req.body, email, password })); }
    catch (error) { done(error); }
  }));

  passport.use("login", new LocalStrategy({ usernameField: "email", passwordField: "password" }, async (email, password, done) => {
    try { done(null, await sessionService.login(email, password)); }
    catch (error) { done(error); }
  }));

  passport.use("current", new JwtStrategy({ jwtFromRequest: cookieExtractor, secretOrKey: jwtSecret }, async (payload, done) => {
    try { done(null, await sessionService.current(payload.sub)); }
    catch (error) { done(error); }
  }));
}
