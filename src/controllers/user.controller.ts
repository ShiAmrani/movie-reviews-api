import { Request, Response } from 'express';
import { getAuthUser } from '../middlewares/auth.middleware';
import * as userService from '../services/user.service';

type IdRequest = Request<{ id: string }>;

export async function list(_req: Request, res: Response) {
  res.json(await userService.listUsers(res.locals.query));
}

export async function getProfile(req: IdRequest, res: Response) {
  res.json(await userService.getPublicProfile(req.params.id));
}

export async function updateRole(req: IdRequest, res: Response) {
  res.json(await userService.updateRole(req.params.id, req.body.role, getAuthUser(res)));
}

export async function remove(req: IdRequest, res: Response) {
  await userService.deleteUser(req.params.id, getAuthUser(res));
  res.status(204).end();
}
