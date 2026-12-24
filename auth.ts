import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import Facebook from "next-auth/providers/facebook"
import bcrypt from "bcryptjs"
import connectDB from "@/lib/mongodb"
import { getUserModel } from "@/lib/models/User"
import { authConfig } from "./auth.config"

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Facebook({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        await connectDB()
        const User = getUserModel()

        const user = await User.findOne({ email: credentials.email })
        if (!user || !user.password) return null

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )
        if (!isValid) return null

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image || user.avatar,
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" || account?.provider === "facebook") {
        if (!user.email || (account.provider === "google" && profile?.email_verified !== true)) return false
        await connectDB()
        const User = getUserModel()

        const email = user.email
        const now = new Date()
        const existingUser = await User.findOneAndUpdate({ email }, {
          $setOnInsert: {
            email,
            name: user.name || email.split("@")[0],
            image: user.image,
            provider: account.provider,
            role: "client",
            active: true,
            createdAt: now,
            updatedAt: now,
          },
        }, { upsert: true, new: true, timestamps: false })

        if (!existingUser?.active || (account.provider === "google" && existingUser.role !== "client")) return false
        if (!existingUser.image && user.image) {
          await User.updateOne({ _id: existingUser._id, image: existingUser.image ?? null }, { $set: { image: user.image } })
        }

        // Attach DB id and role to the user object for JWT
        Object.assign(user, { id: existingUser._id.toString(), role: existingUser.role, image: existingUser.image || user.image })
      }
      return true
    },
  },
})
