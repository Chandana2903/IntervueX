import { requireAuth } from "@clerk/express";
import User from "../models/User.js";

export const protectRoute = [
  requireAuth({ signInUrl: "/sign-in" }),

  async (req, res, next) => {
    try {
      const auth = req.auth();
      const clerkId = auth.userId;
      const claims = auth.sessionClaims || {};

      if (!clerkId) {
        return res.status(401).json({ msg: "Unauthorized - invalid token" });
      }

      let user = await User.findOne({ clerkId });

      if (!user) {
        const email =
          claims.email ||
          claims.email_address ||
          claims?.primary_email_address?.email_address ||
          `${clerkId}@intervuex.local`;
        const fullName =
          claims.full_name ||
          [claims.first_name, claims.last_name].filter(Boolean).join(" ") ||
          claims.username ||
          email.split("@")[0] ||
          "IntervueX User";
        const profileImage = claims.image_url || claims.picture || "";

        user = await User.create({
          clerkId,
          email,
          name: fullName,
          profileImage,
        });
      }

      req.user = user;

      next();
    } catch (e) {
      console.error("Middleware error:", e);
      res.status(500).json({ message: "Internal server error" });
    }
  },
];
