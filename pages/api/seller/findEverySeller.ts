import {Seller} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import type {NextApiRequest, NextApiResponse} from 'next';

export type topSellerReq = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Seller[] | null>) {
  try {
    const raw = req.query.limit;
    const limit = raw === undefined ? 8000 : typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 8000) {
      return res.status(400).json(null);
    }

    const sellers = await prisma.$queryRaw<Seller[]>`
      SELECT DISTINCT slug FROM Seller WHERE slug IS NOT NULL LIMIT ${limit}
    `;
    return res.status(200).json(sellers);
  } catch (e) {
    return res.status(500).json(null);
  }
}
