import NextAuth from 'next-auth';
  
const handler = NextAuth({
    providers: [],
    secret: "process.env.AUTH_SECRET",
    pages: {
      signIn: '/auth/signin',
    },
  });
  

export { handler as GET, handler as POST }
