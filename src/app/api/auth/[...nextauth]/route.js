import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/dbConnect";

// Fallback to NEXTAUTH_SECRET for backward compatibility
const AUTH_SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

export const authOptions = {

  // providers:
  providers: [

    // email and password provider
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text",
          placeholder: "Enter your email.",
        },

        password: {
          label: "Password",
          type: "password",
          placeholder: "Enter your password.",
        },
      },

      async authorize(credentials) {
        const { email, password } = credentials;

        // Verify user exists in database
        const user = await dbConnect("users").findOne({ email });
        if (!user) {
          console.log("User not found with email:", email);
          return null;
        }

        // Verify password matches hash
        if (!user.password) {
          console.log("User has no password (likely registered via OAuth)");
          return null;
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          console.log("Invalid password");
          return null;
        }

        // Return serializable user payload
        return {
          id: user._id ? user._id.toString() : null,
          email: user.email || null,
          name: user.name || null,
          role: user.role || "user",
          image: user.image || null,
        };
      },
    }),

    // google provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  secret: AUTH_SECRET,
  session: { strategy: "jwt" },

  callbacks: {

    // Triggered upon login
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const usersCollection = await dbConnect("users");
          const existingUser = await usersCollection.findOne({
            email: user.email,
          });

          // Auto-register new Google users into MongoDB
          if (!existingUser) {
            await usersCollection.insertOne({
              name: user.name,
              email: user.email,
              image: user.image,
              role: "user",
              provider: "google",
            });
          }

        } catch (error) {
          console.error("Error saving Google user to database:", error);
          return false; // Abort sign-in on DB failure
        }
      }
      return true;
    },

    
    // Inject user data from JWT into the client-side session
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.role = token.role;
      }
      return session;
    },

    // Populate JWT with database values during initial login
    async jwt({ token, user, account }) {
      if (user) {
        const newToken = { ...token };

        if (account?.provider === "google") {
          // Fetch Google user's MongoDB record to inject their true _id and role
          const dbUser = await dbConnect("users").findOne({
            email: user.email,
          });
          if (dbUser) {
            newToken.id = dbUser._id.toString();
            newToken.role = dbUser.role || "user";
          }
        } else {
          // Credentials provider
          newToken.id = user.id;
          newToken.role = user.role || "user";
        }

        newToken.name = user.name;
        return newToken;
      }
      return token;
    },
  },
};

// Export handlers for Next.js API Routes
export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);
export const { GET, POST } = handlers;
