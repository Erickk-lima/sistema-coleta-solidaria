

cd backend

npm install -D prisma@6.19.0
npm install @prisma/client@6.19.0

npx prisma generate
npx prisma migrate dev --name init_usuarios

npm install
npm install cors bcrypt dotenv jsonwebtoken @prisma/client
npm run dev

**outro terminal**

cd frontend
npm install react-router-dom
npm run dev