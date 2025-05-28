import { userService } from "@/infrastructure/business-logic/index";
import { verifyCode } from "@/infrastructure/twillio/twilio-verify";
import { z } from "zod";
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials";

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: {
    signIn: '/login',
  },
  basePath: "/auth",
  secret: "secret",
  providers: [
    Credentials({
      credentials: {
        phoneNumber: { label: "Phone Number", type: "tel" },
        code: { label: "Verification Code", type: "text" }
      },
      async authorize(credentials) {

        console.log(credentials);

        const parsedCredentials = z
          .object({
            phoneNumber: z.string().min(10),
            code: z.string().length(5)
          })
          .safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { phoneNumber, code } = parsedCredentials.data;

        console.log(phoneNumber, code);

        // Verify the code using Twilio
        const isValid = await verifyCode(phoneNumber, code);

        if (!isValid) {
          return null;
        }

        const user = await userService.getUsersByPhoneNumber(phoneNumber);
        console.log('auth',user);

        if (user.length == 0) {
          return null;
        }

        return {
          phoneNumber: user[0].phone_number,
          name: `${user[0].name.first_name} ${user[0].name.last_name}`,
          image: user[0].image_url || null,
        };
      }
    })
  ]
})