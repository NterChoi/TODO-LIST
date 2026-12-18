import { prisma } from "../db.js";

const UNAUTHORIZED_MESSAGE = "로그인한 사용자만 이용 가능합니다.";

export const requireLogin = async (req, res, next) => {
  const sid = req.cookies.sid;
  if (!sid) {
    return res.status(401).json({
      message: UNAUTHORIZED_MESSAGE,
    });
  }

  const session = await prisma.session.findUnique({ where: { id: sid } });
  if (!session || session.expiresAt < new Date()) {
    return res.status(401).json({
      message: UNAUTHORIZED_MESSAGE,
    });
  }

  req.userId = session.userId;
  next();
};
