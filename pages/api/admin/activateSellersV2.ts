import type {NextApiRequest,NextApiResponse} from 'next';
// Legacy endpoint retired. No database access or mutation.
export default function handler(_req:NextApiRequest,res:NextApiResponse){return res.status(410).json({error:'Fonction retirée : utilisez la gestion des marchands V2.'});}
