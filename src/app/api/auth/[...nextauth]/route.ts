import NextAuth from 'next-auth';
  
const handler = NextAuth({
    providers: [],
    secret: "process.env.AUTH_SECRET",
    pages: {
      signIn: '/login',
    },
  });
  

export { handler as GET, handler as POST }
