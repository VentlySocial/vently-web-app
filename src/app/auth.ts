import userService from "@/infrastructure/business-logic/user-service";
import { verifyCode } from "@/infrastructure/twillio/twilio-verify";
import type {
  GetServerSidePropsContext,
  NextApiRequest,
  NextApiResponse,
} from "next"
import { z } from "zod";
import type { NextAuthOptions } from "next-auth"
import { getServerSession } from "next-auth"
import Credentials from "next-auth/providers/credentials";

// You'll need to import and pass this
// to `NextAuth` in `app/api/auth/[...nextauth]/route.ts`
export const config = {
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      id: 'phone',
      name: 'Phone Number',
      credentials: {
        phoneNumber: { label: "Phone Number", type: "tel" },
        code: { label: "Verification Code", type: "text" }
      },
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ 
            phoneNumber: z.string().min(10),
            code: z.string().length(6)
          })
          .safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { phoneNumber, code } = parsedCredentials.data;
        
        // Verify the code using Twilio
        const isValid = await verifyCode(phoneNumber, code);
        
        if (!isValid) {
          return null;
        }

        const user = await userService.getUsersByPhoneNumber(phoneNumber);

        if (user.length == 0) {
          return null;
        }

        return {
          id: user[0].id.toString(),
          phoneNumber: user[0].phone_number,
          name: `${user[0].name.first_name} ${user[0].name.last_name}`,
          image: user[0].image_url
        };
      }
    })
  ]
} satisfies NextAuthOptions

// Use it in server contexts
export function auth(
  ...args:
    | [GetServerSidePropsContext["req"], GetServerSidePropsContext["res"]]
    | [NextApiRequest, NextApiResponse]
    | []
) {
  return getServerSession(...args, config)
}