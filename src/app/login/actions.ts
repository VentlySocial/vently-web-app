'use server'

import { userService } from "@/infrastructure/business-logic";
import { createToken, createAuthCookie } from "@/infrastructure/jwt";
import { verifyCode } from "@/infrastructure/twillio/twilio-verify";
import { cookies } from "next/headers";
import { config } from "@/config";


export async function verify(phoneNumber: string, code: string) {

    const isValid = await verifyCode(phoneNumber, code);

    if (!isValid) {
      return null;
    }

    const user = await userService.getUsersByPhoneNumber(phoneNumber);
    console.log('auth',user);

    if (user.length == 0) {
      return null;
    }

    const token = createToken(user[0].id);
    const { options } = createAuthCookie(token);
    (await cookies()).set(config.auth.cookieName, token, options);
}