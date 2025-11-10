import type { Request, Response } from "express";
import { authService } from "./service.js";
import { signupSchema, loginSchema, mfaVerifySchema } from "./schemas.js";

export const authControllers = {
  async signup(req: Request, res: Response) {
    try {
      const input = signupSchema.parse(req.body);
      const user = await authService.signup(input);

      req.session.userId = user.id;
      req.session.email = user.email;
      req.session.role = user.role;

      if (user.mfaEnabled) {
        res.json({ success: true, mfaRequired: true, userId: user.id });
      } else {
        res.json({
          success: true,
          user: { id: user.id, email: user.email, role: user.role },
        });
      }
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const input = loginSchema.parse(req.body);
      const user = await authService.login(input);

      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.email = user.email;
      req.session.role = user.role;

      if (user.mfaEnabled) {
        res.json({ success: true, mfaRequired: true, userId: user.id });
      } else {
        req.session.mfaVerified = true;
        res.json({
          success: true,
          user: { id: user.id, email: user.email, role: user.role },
        });
      }
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async verifyMFA(req: Request, res: Response) {
    try {
      const input = mfaVerifySchema.parse(req.body);
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const isValid = await authService.verifyMFA(userId, input.token);

      if (!isValid) {
        return res.status(401).json({ error: "Invalid MFA token" });
      }

      req.session.mfaVerified = true;
      res.json({ success: true, message: "MFA verified" });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async logout(req: Request, res: Response) {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true, message: "Logged out" });
    });
  },

  async setupMFA(req: Request, res: Response) {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const mfaData = await authService.generateMFA(userId);
      res.json(mfaData);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async enableMFA(req: Request, res: Response) {
    try {
      const { token } = req.body;
      const userId = req.session.userId;

      if (!userId || !token) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const success = await authService.enableMFA(userId, token);

      if (!success) {
        return res.status(401).json({ error: "Invalid token" });
      }

      res.json({ success: true, message: "MFA enabled" });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      res.json({
        userId: req.session.userId,
        email: req.session.email,
        role: req.session.role,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async updateUsername(req: Request, res: Response) {
    try {
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { username } = req.body;

      if (!username || typeof username !== "string") {
        return res.status(400).json({ error: "Username is required" });
      }

      if (username.trim().length < 3) {
        return res.status(400).json({ error: "Username must be at least 3 characters" });
      }

      const updatedUser = await authService.updateUsername(userId, username.trim());

      res.json({
        success: true,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          username: updatedUser.username,
          fullName: updatedUser.fullName,
          role: updatedUser.role,
        },
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },
};
